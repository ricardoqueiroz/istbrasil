import { DOCUMENT } from '@angular/common';
import { TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { environment } from 'src/environments/environment';
import { RecaptchaLoginError, RecaptchaV3Service } from './recaptcha-v3.service';

describe('RecaptchaV3Service', () => {
    let documento: Document;
    let janela: { grecaptcha?: { ready: (callback: () => void) => void; execute: jasmine.Spy } };
    let service: RecaptchaV3Service;
    const siteKeyOriginal = environment.recaptchaV3SiteKey;
    const script = () => documento.querySelector('script')!;

    beforeEach(() => {
        documento = document.implementation.createHTMLDocument();
        janela = {};
        Object.defineProperty(documento, 'defaultView', { value: janela });
        TestBed.configureTestingModule({ providers: [{ provide: DOCUMENT, useValue: documento }] });
        service = TestBed.inject(RecaptchaV3Service);
        environment.recaptchaV3SiteKey = 'chave-publica-ficticia';
    });

    afterEach(() => {
        environment.recaptchaV3SiteKey = siteKeyOriginal;
    });

    it('recusa o placeholder antes de carregar o script', async () => {
        environment.recaptchaV3SiteKey = 'RECAPTCHA_V3_SITE_KEY_PREENCHER';
        await expectAsync(service.gerarTokenLogin()).toBeRejectedWithError(RecaptchaLoginError);
        expect(documento.querySelector('script')).toBeNull();
    });

    it('compartilha o carregamento, aguarda ready e executa login em cada chamada', async () => {
        const primeira = service.gerarTokenLogin();
        const segunda = service.gerarTokenLogin();
        expect(documento.querySelectorAll('script').length).toBe(1);
        expect(script().src).toBe('https://www.google.com/recaptcha/api.js?render=chave-publica-ficticia');

        let pronto!: () => void;
        const execute = jasmine.createSpy('execute').and.returnValues(
            Promise.resolve('token-um'), Promise.resolve('token-dois'), Promise.resolve('token-tres')
        );
        janela.grecaptcha = { ready: (callback) => { pronto = callback; }, execute };
        script().dispatchEvent(new Event('load'));
        expect(execute).not.toHaveBeenCalled();
        pronto();

        expect(await Promise.all([primeira, segunda])).toEqual(['token-um', 'token-dois']);
        expect(await service.gerarTokenLogin()).toBe('token-tres');
        expect(execute.calls.allArgs()).toEqual(Array.from({ length: 3 }, () => ['chave-publica-ficticia', { action: 'login' }]));
        expect(documento.querySelectorAll('script').length).toBe(1);
    });

    it('permite repetir o carregamento depois de erro do script', async () => {
        const tentativa = service.gerarTokenLogin();
        script().dispatchEvent(new Event('error'));
        await expectAsync(tentativa).toBeRejectedWithError(RecaptchaLoginError);
        expect(documento.querySelector('script')).toBeNull();

        const nova = service.gerarTokenLogin();
        janela.grecaptcha = { ready: (callback) => callback(), execute: jasmine.createSpy('execute').and.resolveTo('token-novo') };
        script().dispatchEvent(new Event('load'));
        expect(await nova).toBe('token-novo');
    });

    it('trata rejeição do Google, token vazio e timeout de execução sem reutilizar tokens', fakeAsync(() => {
        const pendente = new Promise<string>(() => {});
        const execute = jasmine.createSpy('execute').and.rejectWith(new Error('Falha simulada'));
        janela.grecaptcha = { ready: (callback) => callback(), execute };
        let falhas = 0;
        const registrarFalha = (error: unknown) => {
            expect(error).toEqual(jasmine.any(RecaptchaLoginError));
            falhas++;
        };
        void service.gerarTokenLogin().catch(registrarFalha);
        flushMicrotasks();
        execute.and.returnValues(Promise.resolve(' '), pendente, Promise.resolve('token-depois'));
        void service.gerarTokenLogin().catch(registrarFalha);
        flushMicrotasks();
        void service.gerarTokenLogin().catch(registrarFalha);
        tick(10_000);
        expect(falhas).toBe(3);

        let token: string | undefined;
        void service.gerarTokenLogin().then((valor) => { token = valor; });
        flushMicrotasks();
        expect(token).toBe('token-depois');
    }));

    it('limpa o script quando o carregamento excede o prazo', fakeAsync(() => {
        let falha: unknown;
        void service.gerarTokenLogin().catch((error: unknown) => { falha = error; });
        tick(10_000);
        expect(falha).toEqual(jasmine.any(RecaptchaLoginError));
        expect(documento.querySelector('script')).toBeNull();
    }));
});
