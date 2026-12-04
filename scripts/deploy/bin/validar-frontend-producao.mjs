import { spawnSync } from 'node:child_process';
import { lstatSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ENV_BASE = 'src/environments/environment.ts';
const ENV_PRODUCAO = 'src/environments/environment.prod.ts';
const ENV_HOMOLOG = 'src/environments/environment.homolog.ts';

class PublicacaoBloqueada extends Error {}

function bloquear(mensagem) {
    throw new PublicacaoBloqueada(mensagem);
}

function lerChave(arquivo) {
    const conteudo = readFileSync(arquivo, 'utf8');
    const chaves = [...conteudo.matchAll(/^[ \t]*recaptchaV3SiteKey\s*:\s*(['"])([^'"]*)\1/gm)];
    if (chaves.length !== 1 || !/^[A-Za-z0-9_-]+$/.test(chaves[0][2]) || /_PREENCHER/i.test(chaves[0][2])) {
        bloquear(arquivo === ENV_PRODUCAO ? 'Site Key de produção ausente ou inválida.' : 'Site Key de homologação ausente ou inválida.');
    }
    return chaves[0][2];
}

function inventario(pasta, prefixo = '') {
    return readdirSync(join(pasta, prefixo), { withFileTypes: true }).flatMap((item) => {
        const relativo = join(prefixo, item.name);
        if (item.isDirectory()) return inventario(pasta, relativo);
        if (!item.isFile()) bloquear('O artefato contém entradas que não são arquivos regulares.');
        return [relativo];
    });
}

function verificarBundles(pasta, arquivos, producao, homolog) {
    let encontrou = false;
    for (const caminho of arquivos.filter((arquivo) => /\.(?:[cm]?js|html)$/i.test(arquivo))) {
        const conteudo = readFileSync(join(pasta, caminho));
        if (conteudo.includes(homolog)) bloquear('O artefato contém a Site Key de homologação.');
        if (conteudo.includes('RECAPTCHA_V3_SITE_KEY_PREENCHER')) bloquear('O artefato contém o placeholder de reCAPTCHA.');
        if (/\.[cm]?js$/i.test(caminho) && conteudo.includes(producao)) encontrou = true;
    }
    if (!encontrou) bloquear('A Site Key esperada de produção está ausente do JavaScript.');
}

function compararComProducao(pasta, arquivos) {
    const temporario = mkdtempSync(join(tmpdir(), 'ist-frontend-producao-'));
    try {
        const resultado = spawnSync(process.execPath, [
            'node_modules/@angular/cli/bin/ng.js', 'build',
            '--configuration=production', '--output-path', temporario
        ], { stdio: 'ignore' });
        if (resultado.status !== 0) bloquear('Falhou o build de referência com a configuração production.');

        const referencia = join(temporario, 'browser');
        const esperados = inventario(referencia).sort();
        if (arquivos.length !== esperados.length || arquivos.some((arquivo, i) => arquivo !== esperados[i])) {
            bloquear('O inventário do artefato difere do build de produção.');
        }
        for (const arquivo of arquivos) {
            if (!readFileSync(join(pasta, arquivo)).equals(readFileSync(join(referencia, arquivo)))) {
                bloquear('O conteúdo do artefato difere do build de produção.');
            }
        }
    } finally {
        rmSync(temporario, { recursive: true, force: true });
    }
}

try {
    const [configuracao, destino, ...extras] = process.argv.slice(2);
    if (configuracao !== '--configuration=production' || !destino || extras.length) {
        bloquear('Uso: node scripts/deploy/bin/validar-frontend-producao.mjs --configuration=production <diretório browser>.');
    }

    const angular = JSON.parse(readFileSync('angular.json', 'utf8'));
    const replacements = angular.projects?.['sakai-ng']?.architect?.build?.configurations?.production?.fileReplacements;
    const environments = replacements?.filter((item) => item.replace === ENV_BASE);
    if (environments?.length !== 1 || environments[0].with !== ENV_PRODUCAO) {
        bloquear('O build production não seleciona o environment de produção.');
    }

    const producao = lerChave(ENV_PRODUCAO);
    const homolog = lerChave(ENV_HOMOLOG);
    if (producao === homolog) bloquear('A Site Key de produção coincide com a de homologação.');

    const pasta = resolve(destino);
    if (!lstatSync(pasta).isDirectory()) bloquear('Informe a pasta browser do artefato.');
    const arquivos = inventario(pasta).sort();
    if (!arquivos.includes('index.html')) bloquear('O artefato não contém index.html.');
    verificarBundles(pasta, arquivos, producao, homolog);
    compararComProducao(pasta, arquivos);
    console.log('Artefato de produção validado para publicação.');
} catch (error) {
    console.error(error instanceof PublicacaoBloqueada ? error.message : 'Não foi possível verificar a configuração ou ler o artefato.');
    process.exitCode = 1;
}
