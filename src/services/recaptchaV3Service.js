const SITEVERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';
const SECRET_PLACEHOLDER = 'RECAPTCHA_V3_SECRET_KEY_PREENCHER';
const TIMEOUT_MS = 5_000;
const TAMANHO_MAXIMO_TOKEN = 8_192;
const SCORE_MINIMO = 0.5;
const ERROS_TOKEN = new Set(['missing-input-response', 'invalid-input-response', 'timeout-or-duplicate']);

function hostnameValido(hostname) {
    return hostname.length <= 253 && hostname.split('.').every(
        (parte) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(parte)
    );
}

function configuracao() {
    const secret = (process.env.RECAPTCHA_V3_SECRET_KEY ?? '').trim();
    const hostnames = (process.env.RECAPTCHA_V3_ALLOWED_HOSTNAMES ?? '').split(',')
        .map((hostname) => hostname.trim().toLowerCase());
    if (!/^[A-Za-z0-9_-]+$/.test(secret) || secret.toUpperCase() === SECRET_PLACEHOLDER
        || !hostnames.every(hostnameValido)) {
        return null;
    }

    return { secret, hostnames: new Set(hostnames) };
}

const recusado = (categoria) => ({ status: 403, categoria });
const indisponivel = (categoria) => ({ status: 503, categoria });

function avaliarResposta(dados, hostnames) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados) || typeof dados.success !== 'boolean') {
        return indisponivel('resposta_inesperada');
    }

    const erros = Object.entries(dados)
        .filter(([campo]) => /^(?:error|messages?$)/i.test(campo))
        .flatMap(([, valor]) => Array.isArray(valor) ? valor : [valor])
        .filter((valor) => valor != null && valor !== '');

    if (erros.some((erro) => typeof erro === 'string' && /quota/i.test(erro))) {
        return indisponivel('quota');
    }

    if (erros.length) {
        return dados.success === false && erros.every((erro) => ERROS_TOKEN.has(erro))
            ? recusado('token_recusado')
            : indisponivel('erro_provedor');
    }

    if (!dados.success) {
        return recusado('token_recusado');
    }

    const { action, score, hostname } = dados;
    if (!Number.isFinite(score) || score < 0 || score > 1
        || typeof action !== 'string' || typeof hostname !== 'string' || !hostnameValido(hostname.toLowerCase())) {
        return indisponivel('resposta_inesperada');
    }
    if (action !== 'login' || score < SCORE_MINIMO || !hostnames.has(hostname.toLowerCase())) {
        return recusado('avaliacao_recusada');
    }

    return { status: 200 };
}

async function consultarGoogle(token, { secret, hostnames }, signal) {
    let resposta;
    try {
        resposta = await fetch(SITEVERIFY_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ secret, response: token }),
            redirect: 'error',
            signal
        });
    } catch {
        return indisponivel('conexao');
    }
    if (resposta?.ok !== true) {
        return indisponivel('http_provedor');
    }

    try {
        return avaliarResposta(await resposta.json(), hostnames);
    } catch {
        return indisponivel('resposta_inesperada');
    }
}

export async function verificarRecaptchaLogin(token) {
    if (typeof token !== 'string' || token.length === 0 || token.length > TAMANHO_MAXIMO_TOKEN || /[^\x21-\x7e]/.test(token)) {
        return recusado('token_invalido');
    }

    const config = configuracao();
    if (!config) {
        return indisponivel('configuracao');
    }

    const controller = new AbortController();
    let timer;
    const prazo = new Promise((resolve) => {
        timer = setTimeout(() => {
            resolve(indisponivel('timeout'));
            controller.abort();
        }, TIMEOUT_MS);
    });

    try {
        return await Promise.race([consultarGoogle(token, config, controller.signal), prazo]);
    } finally {
        clearTimeout(timer);
        controller.abort();
    }
}
