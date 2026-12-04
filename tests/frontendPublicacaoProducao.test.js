import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const verificador = fileURLToPath(new URL('../scripts/deploy/bin/validar-frontend-producao.mjs', import.meta.url));
const producao = 'site-ficticio-producao';
const homolog = 'site-ficticio-homolog';
const placeholder = 'RECAPTCHA_V3_SITE_KEY_PREENCHER';
const javascript = (chave) => `const siteKey = ${JSON.stringify(chave)};\n`;

function preparar(t, opcoes = {}) {
    const raiz = mkdtempSync(join(tmpdir(), 'ist-validator-test-'));
    t.after(() => rmSync(raiz, { recursive: true, force: true }));
    const gravar = (arquivo, dados) => writeFileSync(join(raiz, arquivo), dados);
    for (const pasta of ['src/environments', 'browser', 'node_modules/@angular/cli/bin']) {
        mkdirSync(join(raiz, pasta), { recursive: true });
    }

    const campo = 'chave' in opcoes ? opcoes.chave : producao;
    gravar('src/environments/environment.prod.ts', campo === undefined
        ? 'export const environment = {};\n'
        : `export const environment = {\n  recaptchaV3SiteKey: '${campo}'\n};\n`);
    gravar('src/environments/environment.homolog.ts', `export const environment = {\n  recaptchaV3SiteKey: '${homolog}'\n};\n`);
    gravar('angular.json', JSON.stringify({
        projects: { 'sakai-ng': { architect: { build: { configurations: { production: {
            fileReplacements: [{ replace: 'src/environments/environment.ts', with: opcoes.replacement ?? 'src/environments/environment.prod.ts' }]
        } } } } } }
    }));

    const index = '<script type="module" src="main.js"></script>';
    gravar('browser/index.html', index);
    gravar('browser/main.js', opcoes.bundle ?? javascript(producao));
    gravar('node_modules/@angular/cli/bin/ng.js', `
        const assert = require('node:assert/strict');
        const fs = require('node:fs');
        const path = require('node:path');
        const [build, config, output, dir] = process.argv.slice(2);
        assert.deepEqual([build, config, output], ['build', '--configuration=production', '--output-path']);
        const browser = path.join(dir, 'browser');
        fs.mkdirSync(browser);
        fs.writeFileSync(path.join(browser, 'index.html'), ${JSON.stringify(index)});
        fs.writeFileSync(path.join(browser, 'main.js'), ${JSON.stringify(javascript(producao))});
    `);
    return () => spawnSync(process.execPath, [
        verificador, opcoes.configuracao ?? '--configuration=production', 'browser'
    ], { cwd: raiz, encoding: 'utf8' });
}

for (const [nome, opcoes, codigo, mensagem] of [
    ['produção consistente', {}, 0, /validado para publicação/],
    ['configuração precisa ser explícita', { configuracao: '--configuration=homologation' }, 1, /Uso:/],
    ['fileReplacement incorreto', { replacement: 'src/environments/environment.homolog.ts' }, 1, /não seleciona/],
    ['chave ausente', { chave: undefined }, 1, /ausente ou inválida/],
    ['chave vazia', { chave: '' }, 1, /ausente ou inválida/],
    ['placeholder no environment', { chave: placeholder }, 1, /ausente ou inválida/],
    ['chave de homologação no environment de produção', { chave: homolog }, 1, /coincide/],
    ['artefato incompatível apesar da chave correta', { bundle: javascript(producao) + 'const debug = true;' }, 1, /difere do build/],
    ['artefato com chave de homologação', { bundle: javascript(producao) + javascript(homolog) }, 1, /contém a Site Key de homologação/],
    ['artefato com placeholder', { bundle: javascript(producao) + javascript(placeholder) }, 1, /contém o placeholder/],
    ['artefato sem a chave esperada', { bundle: javascript('chave-diferente') }, 1, /ausente do JavaScript/]
]) {
    test(nome, (t) => {
        const resultado = preparar(t, opcoes)();
        assert.equal(resultado.status, codigo);
        const saida = resultado.stdout + resultado.stderr;
        assert.match(saida, mensagem);
        assert.ok(!saida.includes(producao) && !saida.includes(homolog) && !saida.includes(placeholder));
    });
}
