import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../shared/auth.service';
import { RecaptchaLoginError, RecaptchaV3Service } from '../../shared/recaptcha-v3.service';
import { CadastroComponent } from './cadastro.component';
import { CadastroStateService } from './services/cadastro-state.service';

describe('CadastroComponent: login com conta existente', () => {
    let component: CadastroComponent;
    let recaptcha: jasmine.SpyObj<RecaptchaV3Service>;
    let auth: AuthService;

    beforeEach(() => {
        recaptcha = jasmine.createSpyObj<RecaptchaV3Service>('RecaptchaV3Service', ['gerarTokenLogin']);
        TestBed.configureTestingModule({ providers: [{ provide: RecaptchaV3Service, useValue: recaptcha }] });
        auth = TestBed.inject(AuthService);
        component = TestBed.runInInjectionContext(() => new CadastroComponent(
            {} as never, {} as never, {} as never, new CadastroStateService(), {} as never, auth, {} as never
        ));
        component.emailLoginExistente = 'pessoa@example.org';
        component.senhaLoginExistente = '123456';
        component.dialogLoginExistenteVisivel = true;
    });

    it('solicita um token novo a cada tentativa e bloqueia o submit simultâneo', async () => {
        let liberarToken!: (token: string) => void;
        let sinalizarInicio!: () => void;
        const iniciou = new Promise<void>((resolve) => { sinalizarInicio = resolve; });
        const primeiroToken = new Promise<string>((resolve) => { liberarToken = resolve; });
        recaptcha.gerarTokenLogin.and.callFake(() => {
            if (recaptcha.gerarTokenLogin.calls.count() === 1) {
                sinalizarInicio();
                return primeiroToken;
            }
            return Promise.resolve('token-dois');
        });
        const fetchSpy = spyOn(window, 'fetch').and.callFake(async () =>
            new Response(JSON.stringify({ message: 'Credenciais inválidas.' }), { status: 401 })
        );

        const primeira = component.autenticarContaExistente();
        await iniciou;
        await component.autenticarContaExistente();
        expect(component.autenticandoContaExistente).toBeTrue();
        expect(recaptcha.gerarTokenLogin).toHaveBeenCalledTimes(1);
        expect(fetchSpy).not.toHaveBeenCalled();
        liberarToken('token-um');
        await primeira;
        await component.autenticarContaExistente();

        expect(recaptcha.gerarTokenLogin).toHaveBeenCalledTimes(2);
        expect(fetchSpy.calls.allArgs().map(([, init]) => JSON.parse(String(init?.body)).recaptchaToken)).toEqual(['token-um', 'token-dois']);
        const [url, init] = fetchSpy.calls.mostRecent().args;
        expect(url).toBe('/api/usuarios/login');
        expect(init?.credentials).toBe('include');
        expect(JSON.parse(String(init?.body))).toEqual({
            email: 'pessoa@example.org',
            senha: '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92',
            manterConectado: false,
            recaptchaToken: 'token-dois'
        });
        expect(component.mensagem).toBe('Credenciais inválidas.');
        expect(component.autenticandoContaExistente).toBeFalse();
    });

    it('não chama a API após falha no reCAPTCHA e permite nova tentativa', async () => {
        recaptcha.gerarTokenLogin.and.rejectWith(new RecaptchaLoginError());
        const fetchSpy = spyOn(window, 'fetch');

        await component.autenticarContaExistente();

        expect(fetchSpy).not.toHaveBeenCalled();
        expect(component.mensagem).toBe(new RecaptchaLoginError().message);
        expect(component.autenticandoContaExistente).toBeFalse();
        expect(component.dialogLoginExistenteVisivel).toBeTrue();

        const usuario = { id_usuario: 10, id_tipo_usuario: 3, nome: 'Pessoa Teste', foto_url: null };
        recaptcha.gerarTokenLogin.and.resolveTo('token-novo');
        fetchSpy.and.resolveTo(new Response(JSON.stringify(usuario), { status: 200 }));
        await component.autenticarContaExistente();

        expect(auth.usuario()).toEqual(usuario);
        expect(component.dialogLoginExistenteVisivel).toBeFalse();
        expect(component.dialogAdesaoVisivel).toBeTrue();
    });
});
