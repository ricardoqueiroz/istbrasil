import { passwordToggleAccessibility } from 'src/app/shared/password-toggle-accessibility';
import { CommonModule, Location } from '@angular/common';
import { Component, Injector, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toObservable } from '@angular/core/rxjs-interop';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { DialogModule } from 'primeng/dialog';
import { InputMaskModule } from 'primeng/inputmask';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { CadastroTipo, isCadastroTipo } from './models/cadastro.model';
import { CadastroStateService } from './services/cadastro-state.service';
import { EnderecoService } from 'src/app/shared/endereco.service';
import { sha256 } from 'src/app/shared/crypto.util';
import { RecaptchaLoginError, RecaptchaV3Service } from 'src/app/shared/recaptcha-v3.service';
import { AuthService, UsuarioLogado } from 'src/app/shared/auth.service';
import { filter, take } from 'rxjs';

interface Cargo {
    id_cargo: number;
    nome_cargo: string;
}

interface ObraOption {
    idObra: number;
    titulo: string;
}

interface ObraPrincipalOption extends ObraOption {
    partitura: string | null;
}

interface UfOption {
    label: string;
    value: string;
}

const UFS: UfOption[] = [
    { label: 'AC', value: 'AC' }, { label: 'AL', value: 'AL' }, { label: 'AP', value: 'AP' }, { label: 'AM', value: 'AM' },
    { label: 'BA', value: 'BA' }, { label: 'CE', value: 'CE' }, { label: 'DF', value: 'DF' }, { label: 'ES', value: 'ES' },
    { label: 'GO', value: 'GO' }, { label: 'MA', value: 'MA' }, { label: 'MT', value: 'MT' }, { label: 'MS', value: 'MS' },
    { label: 'MG', value: 'MG' }, { label: 'PA', value: 'PA' }, { label: 'PB', value: 'PB' }, { label: 'PR', value: 'PR' },
    { label: 'PE', value: 'PE' }, { label: 'PI', value: 'PI' }, { label: 'RJ', value: 'RJ' }, { label: 'RN', value: 'RN' },
    { label: 'RS', value: 'RS' }, { label: 'RO', value: 'RO' }, { label: 'RR', value: 'RR' }, { label: 'SC', value: 'SC' },
    { label: 'SP', value: 'SP' }, { label: 'SE', value: 'SE' }, { label: 'TO', value: 'TO' }
];

@Component({
    selector: 'app-diretoria-cadastro',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink, ButtonModule, DialogModule, InputTextModule, PasswordModule, SelectModule, InputMaskModule, DatePickerModule],
    template: `
        <div class="public-form public-form-shell flex items-center justify-center py-12 px-4">
            <div class="public-form-card w-full max-w-2xl rounded-3xl border border-surface-200 bg-white p-8 shadow-2xl dark:border-surface-700 dark:bg-surface-900">
                <div class="public-form-heading mb-8 text-center">
                    <h1 class="text-3xl font-semibold text-surface-900 dark:text-white">{{ tituloCadastro }}</h1>
                    <p class="mt-2 text-sm text-surface-500">Etapa {{ step }} de {{ totalEtapasVisiveis }}</p>
                </div>

                <div *ngIf="mensagem" class="mb-6 rounded-md border px-3 py-2 text-sm" [ngClass]="{
                    'border-red-200 bg-red-50 text-red-700': tipoMensagem === 'error',
                    'border-green-200 bg-green-50 text-green-700': tipoMensagem === 'success',
                    'border-blue-200 bg-blue-50 text-blue-700': tipoMensagem === 'info'
                }">
                    {{ mensagem }}
                </div>

                <!-- Passo 1: confirmação de nome e e-mail -->
                <form *ngIf="step === 1" (ngSubmit)="confirmarPasso1()" novalidate>
                    <div class="mb-5">
                        <label for="nome" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">Nome completo</label>
                        <input id="nome" pInputText type="text" name="nome" autocomplete="name" [(ngModel)]="nome" placeholder="Seu nome completo" class="w-full" required />
                    </div>

                    <div class="mb-5">
                        <label for="email" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">E-mail</label>
                        <input id="email" pInputText type="email" name="email" autocomplete="email" [(ngModel)]="email" placeholder="seuemail@exemplo.com" class="w-full" required />
                    </div>

                    <div class="mb-5">
                        <label for="confirmarEmail" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">Confirme o e-mail</label>
                        <input id="confirmarEmail" pInputText type="email" name="confirmarEmail" autocomplete="email" [(ngModel)]="confirmarEmail" placeholder="Digite o e-mail novamente" class="w-full" required />
                    </div>

                    <button pButton type="submit" label="Confirmar e Continuar" class="w-full" [disabled]="isLoading"></button>

                    <div class="mt-6 text-center">
                        <button *ngIf="tipoCadastro === 'concorrente'; else loginGenerico" type="button" class="text-sm font-medium text-primary hover:underline" (click)="abrirLoginExistente()">Já possui cadastro? Usar minha conta.</button>
                        <ng-template #loginGenerico><a routerLink="/login" class="text-sm font-medium text-primary hover:underline">Já tem conta? Fazer login.</a></ng-template>
                    </div>
                </form>

                <!-- Passo 2: dados completos -->
                <form *ngIf="step === 2" (ngSubmit)="finalizarCadastro()" novalidate>
                    <div class="public-form-summary mb-5 rounded-md bg-surface-100 dark:bg-surface-800 px-3 py-2 text-sm text-surface-600 dark:text-surface-300">
                        <strong>{{ nome }}</strong> &lt;{{ email }}&gt;
                        <button type="button" class="ml-2 text-primary hover:underline" (click)="voltarPasso1()">alterar</button>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                        <div>
                            <label for="cpf" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">CPF</label>
                            <p-inputMask inputId="cpf" name="cpf" [(ngModel)]="cpf" mask="999.999.999-99" placeholder="000.000.000-00" styleClass="w-full" [required]="true"></p-inputMask>
                        </div>
                        <div>
                            <label for="telefone" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">Celular</label>
                            <p-inputMask inputId="telefone" name="telefone" autocomplete="tel-national" [(ngModel)]="telefoneCelular" mask="(99) 99999-9999" placeholder="(00) 00000-0000" styleClass="w-full" [required]="true"></p-inputMask>
                        </div>
                    </div>

                    <div *ngIf="usaCargo" class="mb-5">
                        <label id="cargo-label" for="cargo" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">Cargo na Diretoria</label>
                        <p-select inputId="cargo" ariaLabelledBy="cargo-label" name="cargo" [(ngModel)]="idCargo" [options]="cargos" optionLabel="nome_cargo" optionValue="id_cargo" placeholder="Selecione o cargo" styleClass="w-full" [required]="true"></p-select>
                    </div>

                    <div class="mb-5">
                        <label for="identidade" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">RG / Identidade (opcional)</label>
                        <input id="identidade" pInputText type="text" name="identidade" [(ngModel)]="identidade" maxlength="20" class="w-full" />
                    </div>

                    <div class="mb-5">
                        <label for="dataNascimento" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">Data de Nascimento</label>
                        <p-datepicker inputId="dataNascimento" name="dataNascimento" [(ngModel)]="dataNascimentoSelecionada" (input)="formatarEntradaDataNascimento($event)" (ngModelChange)="atualizarDataNascimento($event)" dateFormat="dd/mm/yy" [showIcon]="true" [maxDate]="hoje" placeholder="dd/mm/aaaa" styleClass="w-full" [required]="true"></p-datepicker>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                        <div>
                            <label for="senha" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">Senha</label>
                            <p-password [pt]="passwordToggleAccessibility" inputId="senha" name="senha" [(ngModel)]="senha" [toggleMask]="true" styleClass="w-full" inputStyleClass="w-full" placeholder="Mínimo 8 caracteres" autocomplete="new-password"></p-password>
                        </div>
                        <div>
                            <label for="confirmarSenha" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">Confirme a senha</label>
                            <p-password [pt]="passwordToggleAccessibility" inputId="confirmarSenha" name="confirmarSenha" [(ngModel)]="confirmarSenha" [toggleMask]="true" [feedback]="false" styleClass="w-full" inputStyleClass="w-full" placeholder="Repita a senha" autocomplete="new-password"></p-password>
                        </div>
                    </div>

                    <p class="mb-3 text-sm font-medium text-surface-700 dark:text-surface-200">Endereço Completo:</p>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                        <div>
                            <label for="cep" class="mb-2 block text-sm text-surface-600 dark:text-surface-300">CEP</label>
                            <p-inputMask inputId="cep" name="cep" autocomplete="postal-code" [(ngModel)]="cep" mask="99999-999" placeholder="00000-000" styleClass="w-full" (onComplete)="consultarCep()"></p-inputMask>
                        </div>
                        <div class="md:col-span-2">
                            <label for="logradouro" class="mb-2 block text-sm text-surface-600 dark:text-surface-300">Logradouro</label>
                            <input id="logradouro" pInputText type="text" name="logradouro" autocomplete="address-line1" [(ngModel)]="logradouro" class="w-full" />
                        </div>
                        <div>
                            <label for="numero" class="mb-2 block text-sm text-surface-600 dark:text-surface-300">Número</label>
                            <input id="numero" pInputText type="text" name="numero" [(ngModel)]="numero" class="w-full" />
                        </div>
                        <div>
                            <label for="complemento" class="mb-2 block text-sm text-surface-600 dark:text-surface-300">Complemento</label>
                            <input id="complemento" pInputText type="text" name="complemento" autocomplete="address-line2" [(ngModel)]="complemento" class="w-full" />
                        </div>
                        <div>
                            <label for="bairro" class="mb-2 block text-sm text-surface-600 dark:text-surface-300">Bairro</label>
                            <input id="bairro" pInputText type="text" name="bairro" autocomplete="address-level3" [(ngModel)]="bairro" class="w-full" />
                        </div>
                        <div>
                            <label for="cidade" class="mb-2 block text-sm text-surface-600 dark:text-surface-300">Cidade</label>
                            <input id="cidade" pInputText type="text" name="cidade" autocomplete="address-level2" [(ngModel)]="cidade" class="w-full" [disabled]="cidadeBloqueada" />
                        </div>
                        <div>
                            <label id="uf-label" for="uf" class="mb-2 block text-sm text-surface-600 dark:text-surface-300">UF</label>
                            <p-select inputId="uf" ariaLabelledBy="uf-label" name="uf" [(ngModel)]="uf" [options]="ufs" optionLabel="label" optionValue="value" placeholder="UF" styleClass="w-full" [disabled]="ufBloqueada"></p-select>
                        </div>
                    </div>

                    <div class="flex gap-3">
                        <button pButton type="button" label="Voltar" class="w-full p-button-outlined" (click)="voltarPasso1()" [disabled]="isLoading"></button>
                        <button pButton type="submit" label="Continuar" class="w-full" [disabled]="isLoading"></button>
                    </div>
                </form>

                <!-- Passo 3: dados complementares opcionais -->
                <form *ngIf="step === 3" (ngSubmit)="concluirEtapa3()" novalidate>
                    <div class="mb-5">
                        <label for="foto" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">Foto (opcional)</label>
                        <input id="foto" name="foto" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" (change)="selecionarFoto($event)" class="w-full text-sm text-surface-600" />
                        <p class="mt-1 text-xs text-surface-500">JPG, JPEG, PNG ou WEBP. Máximo de 5 MB.</p>
                    </div>

                    <div class="mb-5">
                        <label for="curriculo" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">Currículo (opcional)</label>
                        <textarea id="curriculo" name="curriculo" [(ngModel)]="curriculo" rows="5" class="w-full rounded-md border border-surface-300 p-3 text-sm" placeholder="Escreva um breve currículo"></textarea>
                    </div>

                    <ng-container *ngIf="tipoCadastro === 'concorrente'">
                        <div class="mb-5">
                            <label id="obra1-label" for="obra1" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">Primeira obra</label>
                            <p-select inputId="obra1" ariaLabelledBy="obra1-label" name="obra1" [options]="obraPrincipal ? [obraPrincipal] : []" optionLabel="titulo" optionValue="idObra" [ngModel]="obraPrincipal?.idObra ?? null" [disabled]="true" placeholder="Obra principal" styleClass="w-full"></p-select>
                        </div>

                        <div class="mb-5">
                            <label for="linkVideo1" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">Vídeo da primeira obra</label>
                            <input id="linkVideo1" pInputText type="url" name="linkVideo1" [(ngModel)]="linkVideo1" placeholder="https://www.youtube.com/... ou https://vimeo.com/..." class="w-full" />
                            <div *ngIf="video1EmbedUrl" class="mt-3 aspect-video w-full overflow-hidden rounded-md">
                                <iframe [src]="video1EmbedUrl" title="Vídeo da primeira obra" class="h-full w-full border-0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>
                            </div>
                        </div>

                        <div class="mb-5">
                            <label id="obra2-label" for="obra2" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">Segunda obra</label>
                            <p-select inputId="obra2" ariaLabelledBy="obra2-label" name="obra2" [options]="obrasSecundarias" optionLabel="titulo" optionValue="idObra" [(ngModel)]="segundaObraSelecionada" styleClass="w-full"></p-select>
                            <p class="mt-1 text-xs text-surface-500">As opções de obras serão disponibilizadas após a criação do endpoint correspondente.</p>
                        </div>

                        <div class="mb-5">
                            <label for="linkVideo2" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">Vídeo da segunda obra</label>
                            <input id="linkVideo2" pInputText type="url" name="linkVideo2" [(ngModel)]="linkVideo2" [disabled]="idObra2 === null" placeholder="https://www.youtube.com/... ou https://vimeo.com/..." class="w-full" />
                            <div *ngIf="video2EmbedUrl" class="mt-3 aspect-video w-full overflow-hidden rounded-md">
                                <iframe [src]="video2EmbedUrl" title="Vídeo da segunda obra" class="h-full w-full border-0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>
                            </div>
                        </div>
                    </ng-container>

                    <div class="flex flex-col gap-3 md:flex-row">
                        <button pButton type="button" label="Voltar" class="w-full p-button-outlined" (click)="voltarEtapa3()" [disabled]="isLoading"></button>
                        <button pButton type="button" label="Pular esta etapa" class="w-full p-button-outlined" (click)="pularEtapa3()" [disabled]="isLoading"></button>
                        <button pButton type="submit" label="Concluir cadastro" class="w-full" [disabled]="isLoading"></button>
                    </div>
                </form>
            </div>
        </div>

        <p-dialog header="Entrar com cadastro existente" [(visible)]="dialogLoginExistenteVisivel" [modal]="true" [closable]="!autenticandoContaExistente" [style]="{ width: 'min(92vw, 32rem)' }">
            <form class="public-form" (ngSubmit)="autenticarContaExistente()" novalidate>
                <div *ngIf="mensagem && tipoMensagem === 'error'" role="alert" class="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {{ mensagem }}
                </div>
                <p class="mb-5 text-sm text-surface-600 dark:text-surface-300">Informe as credenciais da sua conta no Instituto Sebastião Tapajós.</p>
                <div class="mb-4">
                    <label for="emailContaExistente" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">E-mail</label>
                    <input id="emailContaExistente" pInputText type="email" name="emailContaExistente" [(ngModel)]="emailLoginExistente" class="w-full" autocomplete="email" />
                </div>
                <div>
                    <label for="senhaContaExistente" class="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-200">Senha</label>
                    <p-password [pt]="passwordToggleAccessibility" inputId="senhaContaExistente" name="senhaContaExistente" [(ngModel)]="senhaLoginExistente" [toggleMask]="true" [feedback]="false" styleClass="w-full" inputStyleClass="w-full" autocomplete="current-password"></p-password>
                </div>
                <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
                    <button pButton type="button" label="Cancelar" class="p-button-outlined" (click)="dialogLoginExistenteVisivel = false" [disabled]="autenticandoContaExistente"></button>
                    <button pButton type="submit" label="Continuar" icon="pi pi-sign-in" [loading]="autenticandoContaExistente" [disabled]="autenticandoContaExistente"></button>
                </div>
            </form>
        </p-dialog>

        <p-dialog
            header="Participar do Festival"
            [(visible)]="dialogAdesaoVisivel"
            [modal]="true"
            [closable]="false"
            [closeOnEscape]="false"
            [style]="{ width: 'min(92vw, 34rem)' }">

            <p class="text-surface-700 dark:text-surface-200">
                Você já possui cadastro no Instituto Sebastião Tapajós.
                Deseja utilizar seus dados cadastrados para participar do
                Segundo Festival de Violões Sebastião Tapajós?
            </p>

            <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <p-button
                    type="button"
                    label="Não"
                    severity="secondary"
                    [outlined]="true"
                    (onClick)="cancelarAdesao()"
                    [disabled]="aderindoAoFestival">
                </p-button>

                <p-button
                    type="button"
                    label="Sim, quero participar"
                    icon="pi pi-check"
                    (onClick)="confirmarAdesao()"
                    [loading]="aderindoAoFestival">
                </p-button>
            </div>
        </p-dialog>

        <p-dialog header="Inscrição no Festival" [(visible)]="dialogContaNaoPermitidaVisivel" [modal]="true" [closable]="false" [closeOnEscape]="false" [style]="{ width: 'min(92vw, 34rem)' }">
            <p *ngIf="tipoContaNaoPermitida === 1" class="text-surface-700 dark:text-surface-200">Você faz parte da <strong>Diretoria</strong> do IST, e pelas regras, não pode se inscrever no festival.</p>
            <p *ngIf="tipoContaNaoPermitida === 4" class="text-surface-700 dark:text-surface-200">Você é um <strong>Colaborador</strong> do IST, e pelas regras, não pode se inscrever no festival.</p>
            <div class="mt-6 flex justify-end">
                <button pButton type="button" label="Fechar" (click)="fecharContaNaoPermitida()"></button>
            </div>
        </p-dialog>
    `
})
export class CadastroComponent implements OnInit {
    readonly passwordToggleAccessibility = passwordToggleAccessibility;
    private readonly injector = inject(Injector);
    private readonly recaptcha = inject(RecaptchaV3Service);
    isLoading = false;
    private cargosSolicitados = false;
    cadastroBasicoConcluido = false;
    mensagemCadastroNeutra = '';
    mensagem = '';
    tipoMensagem: 'success' | 'error' | 'info' = 'info';
    hoje = new Date();
    dataNascimentoSelecionada: Date | null = null;
    private dataNascimentoEmEdicaoInvalida = false;
    cidadeBloqueada = false;
    ufBloqueada = false;
    fotoSelecionada: File | null = null;
    video1EmbedUrl: SafeResourceUrl | null = null;
    video2EmbedUrl: SafeResourceUrl | null = null;
    obraPrincipal: ObraPrincipalOption | null = null;
    obrasSecundarias: ObraOption[] = [{ idObra: 0, titulo: 'Selecione a segunda obra (opcional)' }];
    private obrasSecundariasCarregadas = false;
    dialogLoginExistenteVisivel = false;
    dialogAdesaoVisivel = false;
    dialogContaNaoPermitidaVisivel = false;
    tipoContaNaoPermitida: 1 | 4 | null = null;
    private verificacaoContaInicialFeita = false;
    emailLoginExistente = '';
    senhaLoginExistente = '';
    autenticandoContaExistente = false;
    aderindoAoFestival = false;
    private usuarioAdesao: UsuarioLogado | null = null;

    cargos: Cargo[] = [];
    ufs = UFS;

    get step(): number {
        return this.cadastroStateService.etapaAtual();
    }

    get tipoCadastro(): CadastroTipo {
        return this.cadastroStateService.tipo();
    }

    get totalEtapasVisiveis(): number {
        return this.cadastroStateService.totalEtapas();
    }

    get tituloCadastro(): string {
        const titulos: Record<CadastroTipo, string> = {
            diretoria: 'Cadastro da Diretoria',
            concorrente: 'Cadastro de Concorrente',
            externo: 'Cadastro de Usuário Externo',
            colaborador: 'Cadastro de Colaborador'
        };

        return titulos[this.tipoCadastro];
    }

    get usaCargo(): boolean {
        return this.tipoCadastro === 'diretoria' || this.tipoCadastro === 'colaborador';
    }

    get nome(): string { return this.cadastroStateService.identificacao().nome; }
    set nome(value: string) { this.cadastroStateService.atualizarIdentificacao({ nome: value }); }
    get email(): string { return this.cadastroStateService.identificacao().email; }
    set email(value: string) { this.cadastroStateService.atualizarIdentificacao({ email: value }); }
    get confirmarEmail(): string { return this.cadastroStateService.identificacao().confirmarEmail; }
    set confirmarEmail(value: string) { this.cadastroStateService.atualizarIdentificacao({ confirmarEmail: value }); }
    get cpf(): string { return this.cadastroStateService.dadosPessoais().cpf; }
    set cpf(value: string) { this.cadastroStateService.atualizarDadosPessoais({ cpf: value }); }
    get telefoneCelular(): string { return this.cadastroStateService.dadosPessoais().telefoneCelular; }
    set telefoneCelular(value: string) { this.cadastroStateService.atualizarDadosPessoais({ telefoneCelular: value }); }
    get idCargo(): number | null { return this.cadastroStateService.dadosPessoais().idCargo; }
    set idCargo(value: number | null) { this.cadastroStateService.atualizarDadosPessoais({ idCargo: this.usaCargo ? value : null }); }
    get identidade(): string { return this.cadastroStateService.dadosPessoais().identidade; }
    set identidade(value: string) { this.cadastroStateService.atualizarDadosPessoais({ identidade: value }); }
    get senha(): string { return this.cadastroStateService.dadosPessoais().senha; }
    set senha(value: string) { this.cadastroStateService.atualizarDadosPessoais({ senha: value }); }
    get confirmarSenha(): string { return this.cadastroStateService.dadosPessoais().confirmarSenha; }
    set confirmarSenha(value: string) { this.cadastroStateService.atualizarDadosPessoais({ confirmarSenha: value }); }
    get logradouro(): string { return this.cadastroStateService.dadosPessoais().logradouro; }
    set logradouro(value: string) { this.cadastroStateService.atualizarDadosPessoais({ logradouro: value }); }
    get numero(): string { return this.cadastroStateService.dadosPessoais().numero; }
    set numero(value: string) { this.cadastroStateService.atualizarDadosPessoais({ numero: value }); }
    get complemento(): string { return this.cadastroStateService.dadosPessoais().complemento; }
    set complemento(value: string) { this.cadastroStateService.atualizarDadosPessoais({ complemento: value }); }
    get bairro(): string { return this.cadastroStateService.dadosPessoais().bairro; }
    set bairro(value: string) { this.cadastroStateService.atualizarDadosPessoais({ bairro: value }); }
    get cidade(): string { return this.cadastroStateService.dadosPessoais().cidade; }
    set cidade(value: string) { this.cadastroStateService.atualizarDadosPessoais({ cidade: value }); }
    get uf(): string { return this.cadastroStateService.dadosPessoais().uf; }
    set uf(value: string) { this.cadastroStateService.atualizarDadosPessoais({ uf: value }); }
    get cep(): string { return this.cadastroStateService.dadosPessoais().cep; }
    set cep(value: string) { this.cadastroStateService.atualizarDadosPessoais({ cep: value }); }
    get curriculo(): string { return this.cadastroStateService.dadosComplementares().curriculo; }
    set curriculo(value: string) { this.cadastroStateService.atualizarDadosComplementares({ curriculo: value }); }
    get idObra1(): number | null { return this.cadastroStateService.dadosComplementares().idObra1; }
    get linkVideo1(): string { return this.cadastroStateService.dadosComplementares().linkVideo1; }
    set linkVideo1(value: string) {
        this.cadastroStateService.atualizarDadosComplementares({ linkVideo1: value });
        this.video1EmbedUrl = this.criarVideoEmbedUrl(value);
    }
    get idObra2(): number | null { return this.cadastroStateService.dadosComplementares().idObra2; }
    get segundaObraSelecionada(): number { return this.idObra2 ?? 0; }
    set segundaObraSelecionada(value: number) {
        const idObra = Number(value);

        if (!idObra || idObra === this.obraPrincipal?.idObra) {
            this.cadastroStateService.atualizarDadosComplementares({ idObra2: null, linkVideo2: '' });
            this.video2EmbedUrl = null;
            return;
        }

        this.cadastroStateService.atualizarDadosComplementares({ idObra2: idObra });
    }
    get linkVideo2(): string { return this.cadastroStateService.dadosComplementares().linkVideo2; }
    set linkVideo2(value: string) {
        this.cadastroStateService.atualizarDadosComplementares({ linkVideo2: value });
        this.video2EmbedUrl = this.criarVideoEmbedUrl(value);
    }

    constructor(
        private readonly router: Router,
        private readonly route: ActivatedRoute,
        private readonly enderecoService: EnderecoService,
        private readonly cadastroStateService: CadastroStateService,
        private readonly sanitizer: DomSanitizer,
        private readonly authService: AuthService,
        private readonly location: Location
    ) {}

    ngOnInit(): void {
        this.route.data.subscribe(({ cadastroTipo }) => {
            if (!isCadastroTipo(cadastroTipo)) {
                return;
            }

            const estadoAtual = this.cadastroStateService.getEstado();

            if (estadoAtual.tipo === cadastroTipo) {
                void this.carregarObrasParticipacao(cadastroTipo);
                this.sincronizarDataNascimentoSelecionada();
                this.carregarCargosSeNecessario();
                this.verificarUsuarioLogadoNoCadastroConcorrente();
                return;
            }

            this.cadastroStateService.setTipo(cadastroTipo);
            void this.carregarObrasParticipacao(cadastroTipo);
            this.sincronizarDataNascimentoSelecionada();
            this.carregarCargosSeNecessario();
            this.verificarUsuarioLogadoNoCadastroConcorrente();
        });
    }

    private verificarUsuarioLogadoNoCadastroConcorrente(): void {
        if (this.tipoCadastro !== 'concorrente' || this.verificacaoContaInicialFeita) {
            return;
        }

        this.verificacaoContaInicialFeita = true;
        if (!this.authService.carregando()) {
            this.tratarUsuarioLogadoNoCadastroConcorrente();
            return;
        }

        toObservable(this.authService.carregando, { injector: this.injector })
            .pipe(filter((carregando) => !carregando), take(1))
            .subscribe(() => this.tratarUsuarioLogadoNoCadastroConcorrente());
    }

    private tratarUsuarioLogadoNoCadastroConcorrente(): void {
        const usuario = this.authService.usuario();
        if (!usuario) return;

        if (usuario.id_tipo_usuario === 3) {
            this.usuarioAdesao = usuario;
            this.dialogAdesaoVisivel = true;
            return;
        }

        if (usuario.id_tipo_usuario === 2) {
            void this.router.navigate(['/cadastro/concorrente/videos']);
            return;
        }

        if (usuario.id_tipo_usuario === 1 || usuario.id_tipo_usuario === 4) {
            this.tipoContaNaoPermitida = usuario.id_tipo_usuario;
            this.dialogContaNaoPermitidaVisivel = true;
        }
    }

    private carregarCargosSeNecessario(): void {
        if (!this.usaCargo || this.cargosSolicitados) {
            return;
        }

        this.cargosSolicitados = true;
        void this.carregarCargos();
    }

    private async carregarCargos(): Promise<void> {
        try {
            const response = await fetch('/api/usuarios/cargos');
            if (response.ok) {
                this.cargos = await response.json();
            }
        } catch {
            // Silencioso: o select ficará vazio e o usuário pode tentar novamente ao reenviar o formulário
        }
    }

    private formatarDataIso(data: Date | null): string | null {
        if (!data) {
            return null;
        }

        const ano = data.getFullYear();
        const mes = String(data.getMonth() + 1).padStart(2, '0');
        const dia = String(data.getDate()).padStart(2, '0');

        return `${ano}-${mes}-${dia}`;
    }

    voltarPasso1(): void {
            this.cadastroStateService.setEtapaAtual(1);
        this.mensagem = '';
    }

    voltarEtapa3(): void {
        this.cadastroStateService.setEtapaAtual(2);
        this.mensagem = '';
    }

    abrirLoginExistente(): void {
        this.mensagem = '';
        this.emailLoginExistente = this.email.trim();
        this.senhaLoginExistente = '';
        this.dialogLoginExistenteVisivel = true;
    }

    async autenticarContaExistente(): Promise<void> {
        if (this.autenticandoContaExistente) return;

        const email = this.emailLoginExistente.trim();
        const senha = this.senhaLoginExistente.trim();
        if (!email || !senha) {
            this.tipoMensagem = 'error';
            this.mensagem = 'Informe e-mail e senha para continuar.';
            return;
        }

        this.autenticandoContaExistente = true;
        this.mensagem = '';

        try {
            const senhaCriptografada = await sha256(senha);
            const recaptchaToken = await this.recaptcha.gerarTokenLogin();
            const response = await fetch('/api/usuarios/login', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, senha: senhaCriptografada, manterConectado: false, recaptchaToken })
            });
            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                this.tipoMensagem = 'error';
                this.mensagem = data?.message || 'E-mail ou senha inválidos.';
                return;
            }

            const usuario = data as UsuarioLogado;
            this.authService.definirUsuario(usuario);
            this.dialogLoginExistenteVisivel = false;
            this.usuarioAdesao = usuario;

            if (usuario.id_tipo_usuario === 2) {
                await this.confirmarAdesao();
                return;
            }

            if (usuario.id_tipo_usuario === 3) {
                this.dialogAdesaoVisivel = true;
                return;
            }

            this.tipoMensagem = 'error';
            this.mensagem = 'Esta conta não pode aderir ao Festival por este fluxo.';
        } catch (error) {
            this.tipoMensagem = 'error';
            this.mensagem = error instanceof RecaptchaLoginError ? error.message : 'Não foi possível autenticar a conta. Tente novamente.';
        } finally {
            this.autenticandoContaExistente = false;
        }
    }

    cancelarAdesao(): void {
        this.dialogAdesaoVisivel = false;
        this.usuarioAdesao = null;
        this.location.back();
    }

    fecharContaNaoPermitida(): void {
        this.dialogContaNaoPermitidaVisivel = false;
        this.tipoContaNaoPermitida = null;
        this.location.back();
    }

    async confirmarAdesao(): Promise<void> {
        if (this.aderindoAoFestival || !this.usuarioAdesao) return;

        this.aderindoAoFestival = true;
        this.mensagem = '';

        try {
            const response = await fetch('/api/usuarios/concorrente/aderir', {
                method: 'POST',
                credentials: 'include'
            });
            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                this.tipoMensagem = 'error';
                this.mensagem = data?.message || 'Não foi possível concluir a adesão ao Festival.';
                return;
            }

            this.authService.definirUsuario(data.usuario as UsuarioLogado);
            this.dialogAdesaoVisivel = false;
            await this.router.navigate(['/cadastro/concorrente/videos']);
        } catch {
            this.tipoMensagem = 'error';
            this.mensagem = 'Não foi possível concluir a adesão ao Festival.';
        } finally {
            this.aderindoAoFestival = false;
        }
    }

    private inicializarEtapa3(): void {
        if (this.tipoCadastro === 'concorrente' && this.obraPrincipal && this.idObra1 !== this.obraPrincipal.idObra) {
            this.cadastroStateService.atualizarDadosComplementares({ idObra1: this.obraPrincipal.idObra });
        }
    }

    private async carregarObrasParticipacao(tipo: CadastroTipo): Promise<void> {
        if (tipo !== 'concorrente' || this.obrasSecundariasCarregadas) {
            return;
        }

        this.obrasSecundariasCarregadas = true;

        try {
            const response = await fetch('/api/obra/participacao-concorrente');

            if (!response.ok) {
                throw new Error('Falha ao carregar composições elegíveis.');
            }

            const data = await response.json() as Record<string, unknown>;
            const obraPrincipal = this.ehObraPrincipalOption(data['obraPrincipal']) ? data['obraPrincipal'] : null;
            const obras = Array.isArray(data['obrasElegiveis']) ? data['obrasElegiveis'].filter(this.ehObraOption) : [];
            if (!obraPrincipal) {
                throw new Error('Obra principal inválida.');
            }
            this.obraPrincipal = obraPrincipal;
            this.inicializarEtapa3();
            this.obrasSecundarias = [
                { idObra: 0, titulo: 'Selecione a segunda obra (opcional)' },
                ...obras
            ];
        } catch {
            this.obrasSecundarias = [{ idObra: 0, titulo: 'Selecione a segunda obra (opcional)' }];
            this.tipoMensagem = 'info';
            this.mensagem = 'Não foi possível carregar a lista de segunda obra agora.';
        }
    }

    private ehObraOption(value: unknown): value is ObraOption {
        if (!value || typeof value !== 'object') {
            return false;
        }

        const obra = value as Record<string, unknown>;
        return typeof obra['idObra'] === 'number' && typeof obra['titulo'] === 'string';
    }

    private ehObraPrincipalOption(value: unknown): value is ObraPrincipalOption {
        if (!this.ehObraOption(value)) return false;
        const obra = value as unknown as Record<string, unknown>;
        return obra['partitura'] === null || typeof obra['partitura'] === 'string';
    }

    private sincronizarDataNascimentoSelecionada(): void {
        const value = this.cadastroStateService.dadosPessoais().dataNascimento;
        this.dataNascimentoSelecionada = value ? new Date(`${value}T00:00:00`) : null;
        this.dataNascimentoEmEdicaoInvalida = false;
    }

    atualizarDataNascimento(value: Date | null): void {
        if (!value && this.dataNascimentoEmEdicaoInvalida) {
            return;
        }

        this.dataNascimentoEmEdicaoInvalida = false;
        this.cadastroStateService.atualizarDadosPessoais({
            dataNascimento: this.formatarDataIso(value) || ''
        });
    }

    formatarEntradaDataNascimento(event: Event): void {
        const input = event.target as HTMLInputElement;
        const digits = input.value.replace(/\D/g, '').slice(0, 8);
        let formatted = digits;

        if (digits.length > 2) {
            formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
        }

        if (digits.length > 4) {
            formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
        }

        input.value = formatted;

        if (digits.length === 0) {
            this.dataNascimentoEmEdicaoInvalida = false;
            this.dataNascimentoSelecionada = null;
            this.cadastroStateService.atualizarDadosPessoais({ dataNascimento: '' });
            return;
        }

        if (digits.length < 8) {
            this.dataNascimentoEmEdicaoInvalida = true;
            return;
        }

        const data = this.criarDataNascimentoValida(digits);
        this.dataNascimentoEmEdicaoInvalida = !data || data > this.hoje;

        if (data && !this.dataNascimentoEmEdicaoInvalida) {
            this.dataNascimentoSelecionada = data;
            this.cadastroStateService.atualizarDadosPessoais({
                dataNascimento: this.formatarDataIso(data) || ''
            });
        }
    }

    private criarDataNascimentoValida(digits: string): Date | null {
        const dia = Number(digits.slice(0, 2));
        const mes = Number(digits.slice(2, 4));
        const ano = Number(digits.slice(4, 8));
        const data = new Date(ano, mes - 1, dia);

        if (data.getFullYear() !== ano || data.getMonth() !== mes - 1 || data.getDate() !== dia) {
            return null;
        }

        return data;
    }

    selecionarFoto(event: Event): void {
        const input = event.target as HTMLInputElement;
        const arquivo = input.files?.[0] ?? null;

        if (!arquivo) {
            this.fotoSelecionada = null;
            return;
        }

        const extensaoValida = /\.(jpe?g|png|webp)$/i.test(arquivo.name);
        const tipoValido = ['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type);

        if (!extensaoValida || !tipoValido) {
            this.fotoSelecionada = null;
            input.value = '';
            this.tipoMensagem = 'error';
            this.mensagem = 'Selecione uma imagem JPG, JPEG, PNG ou WEBP.';
            return;
        }

        if (arquivo.size > 5 * 1024 * 1024) {
            this.fotoSelecionada = null;
            input.value = '';
            this.tipoMensagem = 'error';
            this.mensagem = 'A foto deve ter no máximo 5 MB.';
            return;
        }

        this.fotoSelecionada = arquivo;
        this.mensagem = '';
    }

    async consultarCep(): Promise<void> {
        try {
            const endereco = await this.enderecoService.consultarCep(this.cep);

            if (!endereco) {
                this.cidadeBloqueada = false;
                this.ufBloqueada = false;
                this.tipoMensagem = 'error';
                this.mensagem = 'CEP não encontrado. Preencha o endereço manualmente.';
                return;
            }

            this.logradouro = endereco.logradouro || this.logradouro;
            this.bairro = endereco.bairro || this.bairro;
            this.cidade = endereco.localidade;
            this.uf = endereco.uf;
            this.cidadeBloqueada = true;
            this.ufBloqueada = true;
            this.mensagem = '';
        } catch {
            this.cidadeBloqueada = false;
            this.ufBloqueada = false;
            this.tipoMensagem = 'error';
            this.mensagem = 'Não foi possível consultar o CEP. Preencha o endereço manualmente.';
        }
    }

    async confirmarPasso1(): Promise<void> {
        this.mensagem = '';

        if (!this.nome.trim() || !this.email.trim() || !this.confirmarEmail.trim()) {
            this.tipoMensagem = 'error';
            this.mensagem = 'Preencha nome, e-mail e a confirmação de e-mail.';
            return;
        }

        if (this.email.trim().toLowerCase() !== this.confirmarEmail.trim().toLowerCase()) {
            this.tipoMensagem = 'error';
            this.mensagem = 'Os e-mails informados não coincidem.';
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {
            this.tipoMensagem = 'error';
            this.mensagem = 'Informe um e-mail válido.';
            return;
        }

        this.cadastroStateService.setEtapaAtual(2);
    }

    async finalizarCadastro(): Promise<void> {
        this.mensagem = '';

        if (this.cadastroBasicoConcluido) {
            this.tipoMensagem = 'info';
            this.mensagem = this.mensagemCadastroNeutra;
            return;
        }

        if (!this.cpf.trim() || !this.telefoneCelular.trim() || (this.usaCargo && !this.idCargo) || !this.senha.trim() || !this.confirmarSenha.trim() || !this.cep.trim() || !this.logradouro.trim() || !this.numero.trim() || !this.bairro.trim() || !this.cidade.trim() || !this.uf.trim()) {
            this.tipoMensagem = 'error';
            this.mensagem = 'Preencha todos os campos obrigatórios.';
            return;
        }

        if (!this.dataNascimentoSelecionada || this.dataNascimentoEmEdicaoInvalida) {
            this.tipoMensagem = 'error';
            this.mensagem = 'Informe a data de nascimento.';
            return;
        }

        if (this.dataNascimentoSelecionada > this.hoje) {
            this.tipoMensagem = 'error';
            this.mensagem = 'A data de nascimento não pode ser no futuro.';
            return;
        }

        if (this.senha.length < 8) {
            this.tipoMensagem = 'error';
            this.mensagem = 'A senha deve ter no mínimo 8 caracteres.';
            return;
        }

        if (this.senha !== this.confirmarSenha) {
            this.tipoMensagem = 'error';
            this.mensagem = 'As senhas informadas não coincidem.';
            return;
        }

        this.isLoading = true;
        this.tipoMensagem = 'info';
        this.mensagem = 'Criando cadastro...';

        try {
            const senhaCriptografada = await sha256(this.senha);
            const payload: Record<string, unknown> = {
                cadastroTipo: this.tipoCadastro,
                nome: this.nome.trim(),
                email: this.email.trim(),
                confirmarEmail: this.confirmarEmail.trim(),
                cpf: this.cpf,
                telefone_celular: this.telefoneCelular,
                senha: senhaCriptografada,
                identidade: this.identidade,
                data_nascimento: this.cadastroStateService.dadosPessoais().dataNascimento,
                logradouro: this.logradouro,
                numero: this.numero,
                complemento: this.complemento,
                bairro: this.bairro,
                cidade: this.cidade,
                uf: this.uf,
                cep: this.cep
            };

            if (this.usaCargo) {
                payload['id_cargo'] = this.idCargo;
            }

            const response = await fetch('/api/usuarios/cadastro', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                this.tipoMensagem = 'error';
                this.mensagem = data?.message || (response.status === 409 ? 'Este e-mail ou CPF já está cadastrado.' : 'Não foi possível concluir o cadastro.');
                return;
            }

            this.cadastroBasicoConcluido = true;
            this.mensagemCadastroNeutra = data?.message || 'Se for possível concluir o cadastro, enviaremos as instruções para o e-mail informado.';

            if (this.totalEtapasVisiveis === 3) {
                this.inicializarEtapa3();
                this.cadastroStateService.setEtapaAtual(3);
                this.tipoMensagem = 'info';
                this.mensagem = this.mensagemCadastroNeutra;
                return;
            }

            this.tipoMensagem = 'info';
            this.mensagem = this.mensagemCadastroNeutra;
            setTimeout(() => this.router.navigate(['/login']), 2000);
        } catch {
            this.tipoMensagem = 'error';
            this.mensagem = 'Erro ao enviar o cadastro. Tente novamente.';
        } finally {
            this.isLoading = false;
        }
    }

    private validarUrlVideo(url: string): boolean {
        return this.criarVideoEmbedUrl(url) !== null;
    }

    private criarVideoEmbedUrl(url: string): SafeResourceUrl | null {
        const valor = this.extrairVideoEmbedUrl(url);
        return valor ? this.sanitizer.bypassSecurityTrustResourceUrl(valor) : null;
    }

    private extrairVideoEmbedUrl(url: string): string | null {
        try {
            const valor = new URL(url.trim());

            if (valor.protocol !== 'https:') {
                return null;
            }

            const hostname = valor.hostname.toLowerCase();
            let videoId: string | null = null;

            if (hostname === 'youtube.com' || hostname === 'www.youtube.com') {
                if (valor.pathname === '/watch') {
                    videoId = valor.searchParams.get('v');
                } else if (valor.pathname.startsWith('/shorts/') || valor.pathname.startsWith('/embed/')) {
                    videoId = valor.pathname.split('/')[2] || null;
                }

                return videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)
                    ? `https://www.youtube.com/embed/${videoId}`
                    : null;
            }

            if (hostname === 'youtu.be') {
                videoId = valor.pathname.split('/')[1] || null;
                return videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)
                    ? `https://www.youtube.com/embed/${videoId}`
                    : null;
            }

            if (hostname === 'vimeo.com' || hostname === 'www.vimeo.com') {
                videoId = valor.pathname.split('/')[1] || null;
                return videoId && /^\d+$/.test(videoId)
                    ? `https://player.vimeo.com/video/${videoId}`
                    : null;
            }

            return null;
        } catch {
            return null;
        }
    }

    private validarEtapa3(): boolean {
        if (this.tipoCadastro !== 'concorrente') {
            return true;
        }

        if (!this.obraPrincipal || this.idObra1 !== this.obraPrincipal.idObra) {
            this.tipoMensagem = 'error';
            this.mensagem = 'Não foi possível validar a obra principal.';
            return false;
        }

        if (!this.linkVideo1.trim() || !this.validarUrlVideo(this.linkVideo1.trim())) {
            this.tipoMensagem = 'error';
            this.mensagem = 'Informe um vídeo HTTPS válido do YouTube ou Vimeo para a primeira obra.';
            return false;
        }

        if (this.idObra2 === this.obraPrincipal.idObra) {
            this.tipoMensagem = 'error';
            this.mensagem = 'A segunda obra deve ser diferente da primeira.';
            return false;
        }

        if (this.idObra2 !== null && (!this.linkVideo2.trim() || !this.validarUrlVideo(this.linkVideo2.trim()))) {
            this.tipoMensagem = 'error';
            this.mensagem = 'Informe um vídeo HTTPS válido do YouTube ou Vimeo para a segunda obra.';
            return false;
        }

        return true;
    }

    concluirEtapa3(): void {
        this.mensagem = '';

        if (!this.validarEtapa3()) {
            return;
        }

        this.bloquearSubmissaoTemporaria('Os dados complementares foram validados, mas ainda não são persistidos nesta fase.');
    }

    pularEtapa3(): void {
        if (!this.cadastroBasicoConcluido) {
            this.bloquearSubmissaoTemporaria('A conta básica ainda não foi criada.');
            return;
        }

        this.tipoMensagem = 'info';
        this.mensagem = this.mensagemCadastroNeutra;
        setTimeout(() => this.router.navigate(['/login']), 2000);
    }

    private bloquearSubmissaoTemporaria(mensagem = 'A conclusão deste tipo de cadastro será habilitada após a adaptação do backend.'): void {
        this.tipoMensagem = 'info';
        this.mensagem = mensagem;
    }
}
