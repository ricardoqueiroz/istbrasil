import { provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../app.routes';
import { adminGuard } from './guards/admin.guard';
import { juradoGuard } from './guards/jurado.guard';
import { perfilGuard } from './guards/perfil.guard';
import { AppLayout } from './layout/component/app.layout';
import { EditoraComponent } from './pages/editora/editora.component';
import { Notfound } from './pages/notfound/notfound';
import { REDIRECIONAR_LOJA } from './pages/loja-redirecionamento/loja-redirecionamento.component';

describe('Rotas institucionais e redirecionamento da loja', () => {
    let redirecionar: jasmine.Spy;

    beforeEach(() => {
        redirecionar = jasmine.createSpy('redirecionar');
        TestBed.configureTestingModule({
            providers: [
                provideZoneChangeDetection(),
                provideNoopAnimations(),
                provideRouter(appRoutes),
                { provide: REDIRECIONAR_LOJA, useValue: redirecionar }
            ]
        });
        TestBed.overrideComponent(AppLayout, { set: { template: '<router-outlet />' } });
        TestBed.overrideComponent(EditoraComponent, { set: { template: '<p>IST Editora</p>' } });
        TestBed.overrideComponent(Notfound, { set: { template: '<p>Página não encontrada</p>' } });
    });

    for (const url of ['/loja', '/loja/', '/loja?token=segredo', '/loja#fragmento', '/loja/?token=segredo#fragmento']) {
        it(`redireciona ${url} para o endereço independente`, async () => {
            await RouterTestingHarness.create(url);
            expect(redirecionar).toHaveBeenCalledOnceWith('https://loja.istbrasil.org.br/');
        });
    }

    for (const url of [
        '/loja/carrinho', '/loja/produto/1', '/loja/biblioteca', '/loja/biblioteca/recuperar',
        '/loja/recuperar', '/loja/biblioteca/confirmar', '/editora/livro/1',
        '/loja;x=1', '/loja;x=1/carrinho', '/loja/(aux:x)', '/loja(aux:x)',
        '/(loja//aux:x)', '/lojavirtual', '/lojas'
    ]) {
        it(`${url} não corresponde ao matcher exato e segue para notfound`, async () => {
            await RouterTestingHarness.create(url);
            expect(TestBed.inject(Router).url).toBe('/notfound');
            expect(redirecionar).not.toHaveBeenCalled();
        });
    }

    for (const url of ['/loja//x', '/loja//']) {
        it(`${url} é normalizada pelo Router para /loja`, async () => {
            const router = TestBed.inject(Router);
            expect(router.serializeUrl(router.parseUrl(url))).toBe('/loja');
            await RouterTestingHarness.create(url);
            expect(redirecionar).toHaveBeenCalledOnceWith('https://loja.istbrasil.org.br/');
        });
    }

    it('mantém a Editora institucional', async () => {
        const harness = await RouterTestingHarness.create('/editora');
        expect(harness.routeNativeElement?.textContent).toContain('IST Editora');
    });

    it('preserva rotas, guards e flipbook institucionais', () => {
        for (const path of [
            'login', 'confirmar-email', 'esqueci-senha', 'redefinir-senha',
            'eventos', 'eventos/:slug', 'projetos', 'projetos/:slug'
        ]) {
            expect(appRoutes.some(route => route.path === path)).withContext(path).toBeTrue();
        }
        expect(appRoutes.find(route => route.path === 'admin')?.canActivate).toEqual([adminGuard]);
        expect(appRoutes.find(route => route.path === 'jurado')?.children?.every(route => route.canActivate?.includes(juradoGuard))).toBeTrue();
        const cadastro = appRoutes.find(route => route.path === 'cadastro')?.children;
        expect(cadastro?.find(route => route.path === 'concorrente/perfil')?.canActivate).toEqual([perfilGuard]);
        expect(cadastro?.find(route => route.path === 'concorrente/videos')?.canActivate).toEqual([perfilGuard]);
        expect(appRoutes.find(route => route.path === 'flipbooks')?.children?.some(route => route.path === 'book01')).toBeTrue();
        expect(appRoutes.at(-1)).toEqual({ path: '**', redirectTo: '/notfound' });
    });
});
