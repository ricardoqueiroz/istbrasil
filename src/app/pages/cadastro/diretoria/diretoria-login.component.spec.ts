import { RecaptchaLoginError, RecaptchaV3Service } from 'src/app/shared/recaptcha-v3.service';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { DiretoriaLoginComponent } from './diretoria-login.component';

describe('DiretoriaLoginComponent', () => {
  let component: DiretoriaLoginComponent;
  let recaptcha: jasmine.SpyObj<RecaptchaV3Service>;
  let fixture: ComponentFixture<DiretoriaLoginComponent>;

  beforeEach(async () => {
    recaptcha = jasmine.createSpyObj<RecaptchaV3Service>('RecaptchaV3Service', ['gerarTokenLogin']);
    recaptcha.gerarTokenLogin.and.resolveTo('token-teste');
    await TestBed.configureTestingModule({
      imports: [DiretoriaLoginComponent],
      providers: [{ provide: RecaptchaV3Service, useValue: recaptcha }, provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(DiretoriaLoginComponent);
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

  it('preserva o destino legado de Diretoria sem consultar acessos de jurado', async () => {
    const fetchSpy = spyOn(window, 'fetch').and.resolveTo(new Response(JSON.stringify({
      id_usuario: 10, id_tipo_usuario: 1, nome: 'Diretoria', foto_url: null
    }), { status: 200 }));
    spyOn(component, 'criptografarSenha').and.resolveTo('hash');
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    component.email = 'diretoria@example.com';
    component.password = 'senha';
    await component.login();
    expect(navigate).toHaveBeenCalledWith(['/cadastro/diretoria/cadastro']);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.calls.mostRecent().args[0]).toBe('/api/usuarios/login');
    expect(component.tipoMensagem).toBe('success');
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
