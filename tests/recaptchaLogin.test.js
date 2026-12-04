import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import express from 'express';
import { once } from 'node:events';
import { pool } from '../src/config/db.js';
import usuariosController from '../src/controllers/usuariosController.js';
import usuariosRoutes from '../src/routes/usuarios.routes.js';

const token = 'token-ficticio';
const segredo = 'chave-ficticia';
const dadosLogin = { email: ' Pessoa@Example.org ', senha: 'hash-ficticio', recaptchaToken: token };
const respostaValida = { success: true, action: 'login', hostname: 'localhost', score: 0.5 };

function ambiente(t, valores = {}) {
    const configuracao = {
        RECAPTCHA_V3_SECRET_KEY: segredo,
        RECAPTCHA_V3_ALLOWED_HOSTNAMES: 'localhost, exemplo.org',
        ...valores
    };
    for (const [nome, valor] of Object.entries(configuracao)) {
        const anterior = process.env[nome];
        t.after(() => {
            if (anterior === undefined) delete process.env[nome];
            else process.env[nome] = anterior;
        });
        if (valor === undefined) delete process.env[nome];
        else process.env[nome] = valor;
    }
}

function preparar(t, respostaGoogle, valores) {
    ambiente(t, valores);
    const fetch = t.mock.method(globalThis, 'fetch', respostaGoogle);
    const query = t.mock.method(pool, 'query', async () => {
        throw new Error('Uma tentativa recusada não deve consultar o banco');
    });
    const compare = t.mock.method(bcrypt, 'compare', async () => false);
    const aviso = t.mock.method(console, 'warn', () => {});
    const res = {
        status(codigo) { this.codigo = codigo; return this; },
        json(body) { this.body = body; return this; },
        cookie: t.mock.fn()
    };
    return { fetch, query, compare, aviso, res };
}

function conferirRecusa({ query, compare, aviso, res }, status) {
    assert.equal(res.codigo, status);
    const message = status === 403
        ? 'Não foi possível validar a segurança da tentativa. Tente novamente.'
        : 'A verificação de segurança está indisponível no momento. Tente novamente.';
    assert.deepEqual(res.body, { message });
    assert.equal(query.mock.callCount(), 0);
    assert.equal(compare.mock.callCount(), 0);
    assert.equal(res.cookie.mock.callCount(), 0);
    assert.equal(aviso.mock.callCount(), 1);
    assert.match(aviso.mock.calls[0].arguments[1], /^[a-z_]+$/);
}

for (const [nome, recaptchaToken] of [
    ['ausente', undefined], ['vazio', ''], ['espaços', '  '], ['tipo inválido', { valor: token }],
    ['excessivamente grande', 'a'.repeat(8193)]
]) {
    test(`login recusa token ${nome} antes de falar com o Google`, async (t) => {
        const dependencias = preparar(t, async () => Response.json(respostaValida));
        await usuariosController.login({ body: { ...dadosLogin, recaptchaToken } }, dependencias.res);
        conferirRecusa(dependencias, 403);
        assert.equal(dependencias.fetch.mock.callCount(), 0);
    });
}

test('login verifica credenciais obrigatórias antes do token', async (t) => {
    const { fetch, query, res } = preparar(t, async () => Response.json(respostaValida));
    await usuariosController.login({ body: { email: ' ', recaptchaToken: token } }, res);
    assert.equal(res.codigo, 400);
    assert.equal(fetch.mock.callCount(), 0);
    assert.equal(query.mock.callCount(), 0);
});

for (const [nome, ambienteInvalido] of [
    ['segredo ausente', { RECAPTCHA_V3_SECRET_KEY: undefined }],
    ['segredo vazio', { RECAPTCHA_V3_SECRET_KEY: ' ' }],
    ['segredo placeholder', { RECAPTCHA_V3_SECRET_KEY: 'RECAPTCHA_V3_SECRET_KEY_PREENCHER' }],
    ['hosts ausentes', { RECAPTCHA_V3_ALLOWED_HOSTNAMES: undefined }],
    ['hosts vazios', { RECAPTCHA_V3_ALLOWED_HOSTNAMES: ' ' }],
    ['host com URL', { RECAPTCHA_V3_ALLOWED_HOSTNAMES: 'localhost, https://exemplo.org' }],
    ['host curinga', { RECAPTCHA_V3_ALLOWED_HOSTNAMES: '*.exemplo.org' }],
    ['host com porta', { RECAPTCHA_V3_ALLOWED_HOSTNAMES: 'localhost:8443' }]
]) {
    test(`login falha com ${nome} antes de falar com o Google`, async (t) => {
        const dependencias = preparar(t, async () => Response.json(respostaValida), ambienteInvalido);
        await usuariosController.login({ body: dadosLogin }, dependencias.res);
        conferirRecusa(dependencias, 503);
        assert.equal(dependencias.fetch.mock.callCount(), 0);
    });
}

for (const [nome, dados, status] of [
    ['score inferior a 0.5', { ...respostaValida, score: 0.499 }, 403],
    ['score ausente', { ...respostaValida, score: undefined }, 503],
    ['score não numérico', { ...respostaValida, score: '0.9' }, 503],
    ['score não finito', { ...respostaValida, score: Infinity }, 503],
    ['score negativo', { ...respostaValida, score: -0.1 }, 503],
    ['score maior que 1', { ...respostaValida, score: 1.1 }, 503],
    ['token inválido', { success: false, 'error-codes': ['invalid-input-response'] }, 403],
    ['token expirado ou reutilizado', { success: false, 'error-codes': ['timeout-or-duplicate'] }, 403],
    ['action incorreta', { ...respostaValida, action: 'signup' }, 403],
    ['hostname não autorizado', { ...respostaValida, hostname: 'outro.exemplo.org' }, 403],
    ['hostname ausente', { ...respostaValida, hostname: undefined }, 503],
    ['success não booleano', { ...respostaValida, success: 'true' }, 503],
    ['quota apesar de score elevado', { ...respostaValida, score: 0.9, 'error-codes': ['Over free quota.'] }, 503],
    ['código de erro com success true', { ...respostaValida, 'error-codes': ['invalid-input-response'] }, 503],
    ['mensagem de erro', { ...respostaValida, message: 'Erro do provedor' }, 503],
    ['segredo recusado pelo Google', { success: false, 'error-codes': ['invalid-input-secret'] }, 503]
]) {
    test(`login bloqueia ${nome} sem consultar o banco`, async (t) => {
        const dependencias = preparar(t, async () => ({ ok: true, json: async () => dados }));
        await usuariosController.login({ body: dadosLogin }, dependencias.res);
        conferirRecusa(dependencias, status);
        assert.equal(dependencias.fetch.mock.callCount(), 1);
        if (nome.startsWith('quota')) assert.equal(dependencias.aviso.mock.calls[0].arguments[1], 'quota');
    });
}

for (const [nome, responder] of [
    ['falha de conexão', async () => { throw new Error('segredo e detalhes não devem vazar'); }],
    ['HTTP inesperado', async () => new Response('', { status: 502 })],
    ['JSON malformado', async () => new Response('{')]
]) {
    test(`login retorna 503 para ${nome}`, async (t) => {
        const dependencias = preparar(t, responder);
        await usuariosController.login({ body: dadosLogin }, dependencias.res);
        conferirRecusa(dependencias, 503);
        assert.equal(dependencias.fetch.mock.callCount(), 1);
    });
}

for (const etapa of ['requisição', 'leitura do JSON']) {
    test(`prazo de cinco segundos interrompe a ${etapa}`, async (t) => {
        t.mock.timers.enable({ apis: ['setTimeout'] });
        let signal;
        const dependencias = preparar(t, async (_url, init) => {
            signal = init.signal;
            const pendente = new Promise(() => {});
            return etapa === 'requisição' ? pendente : { ok: true, json: () => pendente };
        });
        const tentativa = usuariosController.login({ body: dadosLogin }, dependencias.res);
        await Promise.resolve();
        t.mock.timers.tick(4999);
        assert.equal(dependencias.res.codigo, undefined);
        t.mock.timers.tick(1);
        await tentativa;

        conferirRecusa(dependencias, 503);
        assert.equal(signal.aborted, true);
        assert.equal(dependencias.fetch.mock.callCount(), 1);
        assert.equal(dependencias.aviso.mock.calls[0].arguments[1], 'timeout');
    });
}

for (const score of [0.5, 0.9]) {
    test(`login continua depois de validar score ${score}`, async (t) => {
        ambiente(t);
        const ordem = [];
        const google = t.mock.method(globalThis, 'fetch', async (url, init) => {
            ordem.push('google');
            assert.equal(url, 'https://www.google.com/recaptcha/api/siteverify');
            assert.equal(init.method, 'POST');
            assert.equal(init.headers['Content-Type'], 'application/x-www-form-urlencoded');
            assert.equal(init.redirect, 'error');
            assert.deepEqual([...init.body], [['secret', segredo], ['response', token]]);
            return Response.json({ ...respostaValida, score, hostname: 'EXEMPLO.ORG', 'error-codes': [] });
        });
        t.mock.method(pool, 'query', async (_sql, parametros) => {
            ordem.push('banco');
            assert.deepEqual(parametros, ['pessoa@example.org']);
            return [[{ id_usuario: 7, id_tipo_usuario: 3, nome: 'Pessoa', senha: 'hash-banco', foto: null }]];
        });
        t.mock.method(bcrypt, 'compare', async (senha, hash) => {
            ordem.push('bcrypt');
            assert.equal(senha, dadosLogin.senha);
            assert.equal(hash, 'hash-banco');
            return true;
        });
        const res = {
            cookie: t.mock.fn(() => ordem.push('cookie')),
            status(codigo) { this.codigo = codigo; return this; },
            json(body) { this.body = body; return this; }
        };

        await usuariosController.login({ body: { ...dadosLogin, manterConectado: true } }, res);

        assert.deepEqual(ordem, ['google', 'banco', 'bcrypt', 'cookie']);
        assert.equal(google.mock.callCount(), 1);
        assert.equal(res.codigo, 200);
        assert.deepEqual(res.body, { id_usuario: 7, id_tipo_usuario: 3, nome: 'Pessoa', foto_url: null });
        assert.match(res.cookie.mock.calls[0].arguments[1], /^[^.]+\.[^.]+\.[^.]+$/);
    });
}

test('a rota efetiva limita a 11ª tentativa antes do controller e do Google', async (t) => {
    const clienteHttp = globalThis.fetch;
    const dependencias = preparar(t, async () => Response.json({ success: false, 'error-codes': ['invalid-input-response'] }));
    const app = express();
    app.set('trust proxy', 'loopback');
    app.use(express.json());
    app.use('/api/usuarios', usuariosRoutes);
    const servidor = app.listen(0, '127.0.0.1');
    t.after(() => new Promise((resolve) => servidor.close(resolve)));
    await once(servidor, 'listening');
    const url = `http://127.0.0.1:${servidor.address().port}/api/usuarios/login`;
    const enviar = (body) => clienteHttp(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '192.0.2.10' },
        body: JSON.stringify(body)
    });

    for (let tentativa = 1; tentativa <= 10; tentativa++) {
        const resposta = await enviar(dadosLogin);
        assert.equal(resposta.status, 403);
        await resposta.json();
    }
    const bloqueado = await enviar({});
    assert.equal(bloqueado.status, 429);
    assert.ok(bloqueado.headers.has('ratelimit'));
    await bloqueado.json();

    assert.equal(dependencias.fetch.mock.callCount(), 10);
    assert.equal(dependencias.query.mock.callCount(), 0);
});
