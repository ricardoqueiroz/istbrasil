import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { environment } from 'src/environments/environment';

const SCRIPT_URL = 'https://www.google.com/recaptcha/api.js';
const TIMEOUT_MS = 10_000;

interface RecaptchaV3Api {
    ready(callback: () => void): void;
    execute(siteKey: string, options: { action: 'login' }): Promise<string>;
}

export class RecaptchaLoginError extends Error {
    constructor() {
        super('Não foi possível validar a segurança da tentativa. Tente novamente.');
        this.name = 'RecaptchaLoginError';
    }
}

@Injectable({ providedIn: 'root' })
export class RecaptchaV3Service {
    private readonly document = inject(DOCUMENT);
    private carregamento?: Promise<RecaptchaV3Api>;

    async gerarTokenLogin(): Promise<string> {
        const siteKey = environment.recaptchaV3SiteKey.trim();
        if (!siteKey || siteKey.toUpperCase().includes('_PREENCHER')) {
            throw new RecaptchaLoginError();
        }

        try {
            const api = await this.carregarApi(siteKey);
            const token = await this.comPrazo(api.execute(siteKey, { action: 'login' }));
            if (typeof token !== 'string' || !token.trim()) {
                throw new RecaptchaLoginError();
            }
            return token;
        } catch {
            throw new RecaptchaLoginError();
        }
    }

    private carregarApi(siteKey: string): Promise<RecaptchaV3Api> {
        this.carregamento ??= this.aguardarApi(siteKey).catch((error: unknown) => {
            this.carregamento = undefined;
            throw error;
        });
        return this.carregamento;
    }

    private async aguardarApi(siteKey: string): Promise<RecaptchaV3Api> {
        const janela = this.document.defaultView as (Window & { grecaptcha?: RecaptchaV3Api }) | null;
        if (!janela) {
            throw new RecaptchaLoginError();
        }

        const eventos = new AbortController();
        let scriptCriado: HTMLScriptElement | undefined;

        try {
            return await this.comPrazo(new Promise<RecaptchaV3Api>((resolve, reject) => {
                const aguardarReady = () => {
                    const api = janela.grecaptcha;
                    if (!api || typeof api.ready !== 'function') {
                        reject(new RecaptchaLoginError());
                        return;
                    }
                    try {
                        api.ready(() => resolve(api));
                    } catch (error) {
                        reject(error);
                    }
                };

                if (janela.grecaptcha) {
                    aguardarReady();
                    return;
                }

                const existente = this.document.querySelector<HTMLScriptElement>(`script[src^="${SCRIPT_URL}"]`);
                const script = existente ?? this.document.createElement('script');
                script.addEventListener('load', aguardarReady, { signal: eventos.signal });
                script.addEventListener('error', () => reject(new RecaptchaLoginError()), { signal: eventos.signal });
                if (!existente) {
                    scriptCriado = script;
                    script.src = `${SCRIPT_URL}?render=${encodeURIComponent(siteKey)}`;
                    script.async = true;
                    this.document.head.appendChild(script);
                }
            }));
        } catch (error) {
            scriptCriado?.remove();
            throw error;
        } finally {
            eventos.abort();
        }
    }

    private comPrazo<T>(operacao: Promise<T>): Promise<T> {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const prazo = new Promise<never>((_, reject) => {
            timer = setTimeout(() => reject(new RecaptchaLoginError()), TIMEOUT_MS);
        });
        return Promise.race([operacao, prazo]).finally(() => clearTimeout(timer));
    }
}
