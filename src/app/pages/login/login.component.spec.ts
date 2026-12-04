import { RecaptchaLoginError, RecaptchaV3Service } from 'src/app/shared/recaptcha-v3.service';
import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthService } from '../../shared/auth.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let recaptcha: jasmine.SpyObj<RecaptchaV3Service>;
  let fixture: ComponentFixture<LoginComponent>;

  beforeEach(async () => {
    recaptcha = jasmine.createSpyObj<RecaptchaV3Service>('RecaptchaV3Service', ['gerarTokenLogin']);
    recaptcha.gerarTokenLogin.and.resolveTo('token-teste');
    await TestBed.configureTestingModule({
      imports: [LoginComponent], 
      providers: [{ provide: RecaptchaV3Service, useValue: recaptcha }, provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should validate required fields before login', () => {
    component.email = '';
    component.password = '';

    const result = component.validarCampos();

    expect(result).toBeFalse();
  });

  it('should hash password in sha256 format', async () => {
    const hash = await component.criptografarSenha('123456');

    expect(hash).toBe('8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92');
  });

  for (const falha of [false, true]) {
    it(`preserva login bem-sucedido com ${falha ? 'falha nos acessos' : 'evento autorizado'}`, fakeAsync(() => {
      const usuario = { id_usuario: 10, id_tipo_usuario: 3, nome: 'Jurado Teste', foto_url: null };
      spyOn(window, 'fetch').and.resolveTo({ ok: true, json: async () => usuario } as Response);
      spyOn(component, 'criptografarSenha').and.resolveTo('hash');
      const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      component.email = 'jurado@example.com';
      component.password = 'senha';
      void component.login();
      flushMicrotasks();
      const http = TestBed.inject(HttpTestingController);
      const request = http.expectOne('/api/jurado/acessos');
      if (falha) {
        request.flush({}, { status: 500, statusText: 'Erro' });
      } else {
        request.flush({ eventos: [{ id: 17, slug: 'evento-teste', nome: 'Evento Teste' }] });
      }
      flushMicrotasks();
      expect(navigate).toHaveBeenCalledWith(falha ? ['/'] : ['/jurado', 'evento-teste', 'avaliacoes']);
      expect(TestBed.inject(AuthService).usuario()).toEqual(usuario);
      expect(component.tipoMensagem).toBe('success');
      expect(component.isLoading).toBeFalse();
      http.verify();
    }));
  }

  it('garante a participação e deixa o diálogo global decidir o envio dos vídeos', async () => {
    const usuario = { id_usuario: 20, id_tipo_usuario: 2, nome: 'Concorrente Teste', foto_url: null };
    const fetchSpy = spyOn(window, 'fetch').and.callFake(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url === '/api/usuarios/login') {
        return new Response(JSON.stringify(usuario), { status: 200 });
      }
      if (url === '/api/usuarios/concorrente/aderir') {
        return new Response(JSON.stringify({ usuario }), { status: 200 });
      }
      throw new Error(`URL inesperada: ${url}`);
    });
    spyOn(component, 'criptografarSenha').and.resolveTo('hash');
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    component.email = 'concorrente@example.com';
    component.password = 'senha';

    await component.login();

    expect(fetchSpy.calls.allArgs().map(([url]) => String(url))).toEqual([
      '/api/usuarios/login',
      '/api/usuarios/concorrente/aderir'
    ]);
    expect(navigate).toHaveBeenCalledOnceWith(['/']);
    expect(TestBed.inject(AuthService).usuario()).toEqual(usuario);
    TestBed.inject(HttpTestingController).verify();
  });

  it('não abre a página de vídeos quando a participação do concorrente não pode ser preparada', async () => {
    const usuario = { id_usuario: 20, id_tipo_usuario: 2, nome: 'Concorrente Teste', foto_url: null };
    spyOn(window, 'fetch').and.callFake(async (input: RequestInfo | URL) => {
      if (String(input) === '/api/usuarios/login') {
        return new Response(JSON.stringify(usuario), { status: 200 });
      }
      return new Response(JSON.stringify({ message: 'Participação indisponível.' }), { status: 409 });
    });
    spyOn(component, 'criptografarSenha').and.resolveTo('hash');
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    component.email = 'concorrente@example.com';
    component.password = 'senha';

    await component.login();

    expect(navigate).not.toHaveBeenCalled();
    expect(component.tipoMensagem).toBe('error');
    expect(component.mensagem).toBe('Participação indisponível.');
    TestBed.inject(HttpTestingController).verify();
  });
  it('envia um token novo por tentativa e impede submissões simultâneas', async () => {
    component.email = 'pessoa@example.org';
    component.password = 'senha';
    component.manterConectado = true;
    spyOn(component, 'criptografarSenha').and.resolveTo('hash');
    const fetchSpy = spyOn(window, 'fetch').and.callFake(async () =>
      new Response(JSON.stringify({ message: 'Credenciais inválidas.' }), { status: 401 })
    );
    let liberarToken!: (token: string) => void;
    const primeiroToken = new Promise<string>((resolve) => { liberarToken = resolve; });
    recaptcha.gerarTokenLogin.and.returnValues(primeiroToken, Promise.resolve('token-dois'));
    const primeira = component.login();
    await component.login();
    expect(component.isLoading).toBeTrue();
    expect(recaptcha.gerarTokenLogin).toHaveBeenCalledTimes(1);
    expect(fetchSpy).not.toHaveBeenCalled();
    liberarToken('token-um');
    await primeira;
    await component.login();

    expect(recaptcha.gerarTokenLogin).toHaveBeenCalledTimes(2);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(fetchSpy.calls.allArgs().map(([, init]) => JSON.parse(String(init?.body)).recaptchaToken)).toEqual(['token-um', 'token-dois']);
    expect(fetchSpy.calls.mostRecent().args[1]?.credentials).toBe('include');
    expect(JSON.parse(String(fetchSpy.calls.mostRecent().args[1]?.body))).toEqual({
      id_tipo_usuario: Number(component.idTipoUsuario), email: component.email, senha: 'hash',
      manterConectado: true, recaptchaToken: 'token-dois'
    });
    expect(component.mensagem).toBe('Credenciais inválidas.');
    expect(component.isLoading).toBeFalse();
  });

  it('restaura o formulário e evita chamar a API quando o reCAPTCHA falha', async () => {
    component.email = 'pessoa@example.org';
    component.password = 'senha';
    spyOn(component, 'criptografarSenha').and.resolveTo('hash');
    const fetchSpy = spyOn(window, 'fetch');
    recaptcha.gerarTokenLogin.and.rejectWith(new RecaptchaLoginError());

    await component.login();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(component.mensagem).toBe(new RecaptchaLoginError().message);
    expect(component.isLoading).toBeFalse();
  });

});
