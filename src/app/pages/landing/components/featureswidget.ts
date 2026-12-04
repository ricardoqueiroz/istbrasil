import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AccordionModule } from 'primeng/accordion';


@Component({
    selector: 'features-widget',
    standalone: true,
    imports: [CommonModule, RouterModule, AccordionModule],
    styles: [`
        .institute,
        .patron-intro,
        .recognition {
            display: contents;
        }

        .card-frame {
            height: 160px;
        }

        .card-icon {
            width: 3.5rem;
            height: 3.5rem;
        }

        .card-icon i {
            font-size: var(--text-2xl);
            line-height: var(--text-2xl--line-height);
        }

        .patron {
            border-radius: 20px;
            background: linear-gradient(0deg, rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.6)), radial-gradient(77.36% 256.97% at 77.36% 57.52%, #efe1af 0%, #c3dcfa 100%);
        }

        @media (width < 1024px) {
            #features {
                --section-inset: 16px;
                --section-title: 22px;
                --section-subtitle: 14px;
                --card-title: 16px;
                --card-description: 13px;
                --life-title: 20px;
                --biography: 16px;
                --button-text: 14px;
                --accordion-title: 15px;
                --accordion-copy: 14px;
                margin: var(--section-inset) 0 0;
                padding: 0;
            }

            .features-grid {
                display: block;
            }

            .institute {
                display: grid;
                grid-template-columns: minmax(0, 1fr);
                gap: 12px;
                padding: var(--section-inset);
                background: #f3f8f5;
            }

            .institute-heading {
                grid-column: 1 / -1;
                margin: 0 0 4px;
            }

            .section-title {
                font-size: var(--section-title);
                line-height: 1.2;
            }

            .section-subtitle {
                font-size: var(--section-subtitle);
                line-height: 1.4;
            }

            .institute-card {
                grid-column: auto;
                margin: 0;
                padding: 0;
            }

            .card-frame {
                height: 100%;
            }

            .card-body {
                padding: 12px;
            }

            .card-icon {
                width: 32px;
                height: 32px;
                margin-bottom: 8px;
            }

            .card-icon i {
                font-size: 16px;
                line-height: 1;
            }

            .card-title {
                margin-top: 0;
                font-size: var(--card-title);
                line-height: 1.25;
            }

            .card-description {
                display: block;
                font-size: var(--card-description);
                line-height: 1.45;
            }

            .patron {
                margin: 0;
                padding: 0;
                border-radius: 0;
            }

            .patron-body {
                padding: 0;
            }

            .patron-intro {
                display: flex;
                flex-direction: column;
                align-items: center;
                align-self: stretch;
                padding: var(--section-inset);
            }

            .patron-image {
                margin-block: 16px;
            }

            .life-title {
                font-size: var(--life-title);
                line-height: 1.25;
            }

            .biography {
                margin: 0;
                font-size: var(--biography);
                line-height: 1.5;
            }

            .reader {
                margin: 16px 0 0;
            }

            .reader a {
                gap: 12px;
                padding: 12px;
            }

            .reader-cover {
                width: 7rem;
            }

            .reader-cta {
                font-size: var(--button-text);
                line-height: 1.3;
                padding: 8px 12px;
            }

            .patron-links {
                gap: 12px;
                margin: 16px 0 0;
            }

            .patron-links a {
                display: flex;
                align-items: center;
                justify-content: center;
                min-height: 44px;
                padding: 8px 12px;
                font-size: var(--button-text);
                line-height: 1.3;
            }

            .recognition {
                display: block;
                align-self: stretch;
                padding: var(--section-inset);
                background: #f7f7ef;
            }

            .recognition-heading {
                margin: 0;
            }

            .recognition-panels {
                display: block;
                max-width: none;
                margin-top: 12px;
            }

            p-accordion {
                --p-accordion-header-padding: 12px;
                --p-accordion-content-padding: 0 12px 12px;
            }

            p-accordion-header > div {
                min-width: 0;
            }

            .accordion-crest {
                flex-shrink: 0;
                width: 28px;
                height: auto;
                margin-right: 8px;
            }

            .accordion-title {
                margin: 0;
                font-size: var(--accordion-title);
                line-height: 1.3;
            }

            .accordion-copy {
                font-size: var(--accordion-copy);
                line-height: 1.5;
            }

            :host-context(.app-dark) .institute {
                background: var(--color-slate-900);
            }

            :host-context(.app-dark) .card-body {
                background: var(--color-slate-800);
            }

            :host-context(.app-dark) .patron {
                background: radial-gradient(ellipse at top, #3c3625, var(--color-slate-900));
            }

            :host-context(.app-dark) .biography,
            :host-context(.app-dark) .life-title {
                color: var(--color-slate-100);
            }

            :host-context(.app-dark) .recognition {
                background: var(--color-slate-950);
            }
        }

        @media (360px <= width < 768px) {
            .institute {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }
        }

        @media (768px <= width < 1024px) {
            #features {
                --section-inset: 24px;
                --section-title: 26px;
                --section-subtitle: 16px;
                --card-title: 18px;
                --card-description: 14px;
                --life-title: 22px;
                --biography: 17px;
                --button-text: 15px;
                --accordion-title: 16px;
                --accordion-copy: 16px;
            }

            .institute {
                grid-template-columns: repeat(3, minmax(0, 1fr));
            }

            .reader-cover {
                width: 9rem;
            }
        }
    `],
    template: ` <div id="features" class="institutional-container py-6 px-6 lg:px-20 mt-8 mx-0 lg:mx-20">
        <div class="features-grid grid grid-cols-12 gap-4 justify-center">
            <div class="institute">
                <div class="institute-heading col-span-12 text-center mt-20 mb-6">
                    <div class="section-title text-emerald-900 dark:text-surface-0 font-normal mb-2 text-4xl">Conheça o Instituto</div>
                    <span class="section-subtitle text-muted-color text-2xl">Compromisso com a excelência e inovação</span>
                </div>
                <!-- link para a página /instituto -->
                <div class="institute-card col-span-12 md:col-span-12 lg:col-span-4 p-0 lg:pr-8 lg:pb-8 mt-6 lg:mt-0">
                    <a routerLink="/instituto" class="block h-full">
                        <div class="card-frame" style="padding: 2px; border-radius: 10px; background: linear-gradient(90deg, rgba(253, 228, 165, 0.2), rgba(187, 199, 205, 0.2)), linear-gradient(180deg, rgba(253, 228, 165, 0.2), rgba(187, 199, 205, 0.2))">
                            <div class="card-body p-4 bg-surface-0 dark:bg-surface-900 h-full" style="border-radius: 8px">
                                <div class="card-icon flex items-center justify-center bg-yellow-200 mb-4" style="border-radius: 10px">
                                    <i class="fa-solid fa-users text-yellow-700"></i>
                                </div>
                                <div class="card-title mt-6 mb-1 text-emerald-900 dark:text-surface-0 text-xl font-semibold">Quem somos</div>
                                <span class="card-description text-surface-600 dark:text-surface-200">Objetivos & princípios.</span>
                            </div>
                        </div>
                    </a>
                </div>
                <!-- link para a página /transparencia -->
                <div class="institute-card col-span-12 md:col-span-12 lg:col-span-4 p-0 lg:pr-8 lg:pb-8 mt-6 lg:mt-0">
                    <a routerLink="/transparencia" class="block h-full">
                        <div class="card-frame" style="padding: 2px; border-radius: 10px; background: linear-gradient(90deg, rgba(145, 226, 237, 0.2), rgba(251, 199, 145, 0.2)), linear-gradient(180deg, rgba(253, 228, 165, 0.2), rgba(172, 180, 223, 0.2))">
                            <div class="card-body p-4 bg-surface-0 dark:bg-surface-900 h-full" style="border-radius: 8px">
                                <div class="card-icon flex items-center justify-center bg-cyan-200 mb-4" style="border-radius: 10px">
                                    <i class="fa-solid fa-magnifying-glass-chart text-cyan-700"></i>
                                </div>
                                <div class="card-title mt-6 mb-1 text-emerald-900 dark:text-surface-0 text-xl font-semibold">Transparência</div>
                                <span class="card-description text-surface-600 dark:text-surface-200">Informações claras e acessíveis.</span>
                            </div>
                        </div>
                    </a>
                </div>
                <!-- link para a página /localizacao -->
                <div class="institute-card col-span-12 md:col-span-12 lg:col-span-4 p-0 lg:pb-8 mt-6 lg:mt-0">
                    <a routerLink="/localizacao" class="block h-full">
                        <div class="card-frame" style="padding: 2px; border-radius: 10px; background: linear-gradient(90deg, rgba(145, 226, 237, 0.2), rgba(172, 180, 223, 0.2)), linear-gradient(180deg, rgba(172, 180, 223, 0.2), rgba(246, 158, 188, 0.2))">
                            <div class="card-body p-4 bg-surface-0 dark:bg-surface-900 h-full" style="border-radius: 8px">
                                <div class="card-icon flex items-center justify-center bg-indigo-200" style="border-radius: 10px">
                                    <i class="fa-solid fa-map-location-dot text-indigo-700"></i>
                                </div>
                                <div class="card-title mt-6 mb-1 text-emerald-900 dark:text-surface-0 text-xl font-semibold">Localização</div>
                                <span class="card-description text-surface-600 dark:text-surface-200">Santarém - Pará - Brasil</span>
                            </div>
                        </div>
                    </a>
                </div>
                <!-- link para a página /editora -->
                <div class="institute-card col-span-12 md:col-span-12 lg:col-span-4 p-0 lg:pr-8 lg:pb-8 mt-6 lg:mt-0">
                    <a routerLink="/editora" class="block h-full">
                        <div class="card-frame" style="padding: 2px; border-radius: 10px; background: linear-gradient(90deg, rgba(187, 199, 205, 0.2), rgba(251, 199, 145, 0.2)), linear-gradient(180deg, rgba(253, 228, 165, 0.2), rgba(145, 210, 204, 0.2))">
                            <div class="card-body p-4 bg-surface-0 dark:bg-surface-900 h-full" style="border-radius: 8px">
                                <div class="card-icon flex items-center justify-center bg-slate-200 mb-4" style="border-radius: 10px">
                                    <i class="fa-solid fa-book-open-reader text-slate-700"></i>
                                </div>
                                <div class="card-title mt-6 mb-1 text-emerald-900 dark:text-surface-0 text-xl font-semibold">IST Editora</div>
                                <span class="card-description text-surface-600 dark:text-surface-200">Publicações e conteúdos culturais.</span>
                            </div>
                        </div>
                    </a>
                </div>
                <!-- link para a página /eventos -->
                <div class="institute-card col-span-12 md:col-span-12 lg:col-span-4 p-0 lg:pr-8 lg:pb-8 mt-6 lg:mt-0">
                    <a routerLink="/eventos" class="block h-full">
                        <div class="card-frame" style="padding: 2px; border-radius: 10px; background: linear-gradient(90deg, rgba(187, 199, 205, 0.2), rgba(246, 158, 188, 0.2)), linear-gradient(180deg, rgba(145, 226, 237, 0.2), rgba(160, 210, 250, 0.2))">
                            <div class="card-body p-4 bg-surface-0 dark:bg-surface-900 h-full" style="border-radius: 8px">
                                <div class="card-icon flex items-center justify-center bg-orange-200 mb-4" style="border-radius: 10px">
                                    <i class="fa-solid fa-calendar-days text-orange-700"></i>
                                </div>
                                <div class="card-title mt-6 mb-1 text-emerald-900 dark:text-surface-0 text-xl font-semibold">Eventos</div>
                                <span class="card-description text-surface-600 dark:text-surface-200">Eventos apoiados & programação.</span>
                            </div>
                        </div>
                    </a>
                </div>
                <!-- link para a página /projetos -->
                <div class="institute-card col-span-12 md:col-span-12 lg:col-span-4 p-0 lg:pb-8 mt-6 lg:mt-0">
                    <a routerLink="/projetos" class="block h-full">
                        <div class="card-frame" style="padding: 2px; border-radius: 10px; background: linear-gradient(90deg, rgba(251, 199, 145, 0.2), rgba(246, 158, 188, 0.2)), linear-gradient(180deg, rgba(172, 180, 223, 0.2), rgba(212, 162, 221, 0.2))">
                            <div class="card-body p-4 bg-surface-0 dark:bg-surface-900 h-full" style="border-radius: 8px">
                                <div class="card-icon flex items-center justify-center bg-pink-200 mb-4" style="border-radius: 10px">
                                    <i class="fa-solid fa-children text-pink-700"></i>
                                </div>
                                <div class="card-title mt-6 mb-1 text-emerald-900 dark:text-surface-0 text-xl font-semibold">Projetos</div>
                                <span class="card-description text-surface-600 dark:text-surface-200">Gestão de recursos e projetos.</span>
                            </div>
                        </div>
                    </a>
                </div>
            </div>

            <!-- link para a página /patrono/info -->
            <div
                class="patron col-span-12 mt-6 mb-20 p-2 md:p-20 lg:p-6"
            >
                <div class="block h-full">
                    <div class="patron-body flex flex-col justify-center items-center text-center px-4 py-4 md:py-0">
                        <div class="patron-intro">
                            <div class="section-title text-emerald-900 dark:text-surface-0 font-normal mb-2 text-4xl">Sebastião Tapajós</div>
                            <span class="section-subtitle text-muted-color text-2xl">Exemplo de dedicação e talento</span>
                            <img src="/assets/images/st-banner.jpg" class="patron-image mt-6 mb-6 rounded-2xl shadow-xl !max-w-full h-auto" alt="Sebastião Tapajós" />
                            <div class="life-title text-gray-900 mb-2 text-3xl font-semibold">Vida & Obra</div>
                            <p class="biography text-gray-900 sm:line-height-2 md:line-height-4 text-2xl mt-6" style="max-width: 800px">
                                O encontro perfeito entre a alma brasileira e a técnica universal. Em mais de 50 anos de carreira, levou a cultura amazônica para dialogar com o Jazz e a música erudita mundial. Descubra a história, as lutas e as glórias deste ícone que carregou o nome de um rio e a força de um povo.
                            </p>
                            <!-- Destaque para o Leitor Digital do Livro -->
                            <div class="reader mt-8 mb-6 flex flex-col items-center w-full max-w-[800px] lg:max-w-none">
                                <a routerLink="/flipbooks/book01" class="group flex flex-col md:flex-row items-center justify-between p-6 bg-white/90 dark:bg-slate-800/90 rounded-2xl border-2 border-emerald-200 dark:border-slate-700 shadow-xl hover:shadow-2xl hover:border-emerald-500 dark:hover:border-emerald-400 transition-all duration-300 transform hover:-translate-y-1 w-full gap-6">
                                    <div class="flex flex-col items-center md:items-start text-center md:text-left grow">
                                        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 rounded-full text-sm font-semibold mb-3 border border-emerald-200 dark:border-emerald-800">
                                            <i class="fa-solid fa-book-open-reader"></i>
                                            <span>Leitor Digital</span>
                                        </div>
                                        <span class="card-title text-2xl md:text-3xl font-bold text-slate-800 dark:text-white mb-2 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                                            Sebastião de Todo o Tapajós
                                        </span>
                                        <p class="card-description text-slate-600 dark:text-slate-300 text-base md:text-lg mb-4">
                                            Explore as páginas, partituras e registros históricos do livro oficial em nossa plataforma de leitura interativa.
                                        </p>
                                        <span class="reader-cta inline-flex items-center gap-2 text-white font-bold text-sm px-5 py-2.5 bg-emerald-600 group-hover:bg-emerald-700 rounded-lg shadow-md transition-colors">
                                            <span>Abrir Livro Digital</span>
                                            <i class="pi pi-arrow-right text-xs"></i>
                                        </span>
                                    </div>
                                    <div class="relative shrink-0 overflow-hidden rounded-lg shadow-2xl border-2 border-slate-200 dark:border-slate-700 group-hover:border-emerald-500 transition-colors">
                                        <img src="assets/flipbooks/book01/p_001.png" alt="Capa do livro Sebastião de Todo o Tapajós" class="reader-cover w-44 sm:w-52 md:w-56 h-auto object-cover transform group-hover:scale-105 transition-transform duration-300" />
                                    </div>
                                </a>
                            </div>

                            <!-- Links para as páginas /patrono/biografia, /patrono/obra, /patrono/museu -->
                            <div class="patron-links mt-8 flex w-full max-w-[800px] flex-col justify-center gap-8 md:flex-row lg:max-w-none">
                                <a routerLink="/patrono/biografia" class="px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors w-full md:w-56 text-center"><i class="layout-menuitem-icon pi pi-fw pi-info-circle mr-2"></i><span class="layout-menuitem-text ng-tns-c207508854-18">Biografia</span></a>
                                <a routerLink="/patrono/obra" class="px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors w-full md:w-56 text-center"><i class="layout-menuitem-icon pi-fw  pi pi-volume-up mr-2"></i><span class="layout-menuitem-text ng-tns-c207508854-18">Obra Musical</span></a>
                                <a routerLink="/patrono/discografia" class="px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors w-full md:w-56 text-center"><i class="layout-menuitem-icon pi pi-fw pi-fw pi-headphones mr-2"></i><span class="layout-menuitem-text ng-tns-c207508854-18">Discografia</span></a>
                            </div>
                        </div>

                        <div class="recognition">
                            <div class="recognition-heading text-center mt-8">
                                <div class="section-title text-emerald-900 dark:text-surface-0 font-normal mb-2 text-4xl">Reconhecimento da Obra</div>
                                <span class="section-subtitle text-muted-color text-2xl">Patrimônio Cultural</span>
                            </div>

                            <div class="recognition-panels mt-8 flex w-full max-w-[800px] flex-col justify-center gap-8 md:flex-row lg:max-w-none">
                                <p-accordion value="null">
                                    <p-accordion-panel value="0">
                                        <p-accordion-header>
                                            <div  class="flex items-center text-left">
                                                <img src="/assets/images/brasao-federal.png" class="accordion-crest !max-w-[50px] h-fit mr-4" alt="Brasão Federal" />
                                                <div class="accordion-title leading-none text-emerald-900 dark:text-surface-0 text-2xl font-normal mb-4 text-left">Manifestação da Cultura Nacional</div>
                                            </div>
                                        </p-accordion-header>
                                        <p-accordion-content>
                                            <div class="accordion-copy text-surface-700 dark:text-surface-100 text-xl leading-normal text-left">
                                                <div class="mb-4">
                                                    <strong>Legislação:</strong> Lei Federal nº 15.319, de 29 de dezembro de 2025.
                                                </div>
                                                <div class="mb-4">
                                                    <strong>Autoria:</strong> Deputado Federal Airton Luiz Faleiro
                                                </div>
                                                <div>
                                                    <strong>Sobre o reconhecimento:</strong> Esta lei eleva a obra de Sebastião Tapajós ao mais alto patamar da cultura brasileira, assegurando sua proteção e difusão em todo o território nacional. É o reconhecimento definitivo de que seus acordes são fundamentais para a identidade musical do Brasil.
                                                </div>
                                            </div>
                                        </p-accordion-content>
                                    </p-accordion-panel>

                                    <p-accordion-panel value="1">
                                        <p-accordion-header>
                                            <div  class="flex items-center text-left">
                                                <img src="/assets/images/brasao-estadual.png" class="accordion-crest !max-w-[50px] h-fit mr-4" alt="Brasão Estadual" />
                                                <div class="accordion-title leading-none text-emerald-900 dark:text-surface-0 text-2xl font-normal mb-4">Patrimônio Cultural Imaterial do Estado do Pará</div>
                                            </div>
                                        </p-accordion-header>
                                        <p-accordion-content>
                                            <div class="accordion-copy text-surface-700 dark:text-surface-100 text-xl leading-normal text-left">
                                                <div class="mb-4">
                                                    <strong>Legislação:</strong> Lei Estadual nº 9.652, de 1º de julho de 2022.
                                                </div>
                                                <div class="mb-4">
                                                    <strong>Autoria:</strong> Deputada Estadual Dilvanda Faro.
                                                </div>
                                                <div>
                                                    <strong>Sobre o reconhecimento:</strong> Consagra o legado artístico de Tapajós como um bem de natureza imaterial essencial para a memória do povo paraense. A lei garante a preservação de sua técnica violonística única como um tesouro do Estado do Pará.
                                                </div>
                                            </div>
                                        </p-accordion-content>
                                    </p-accordion-panel>

                                    <p-accordion-panel value="2">
                                        <p-accordion-header>
                                            <div  class="flex items-center text-left">
                                                <img src="/assets/images/brasao-municipal.png" class="accordion-crest !max-w-[50px] h-fit mr-4" alt="Brasão Municipal" />
                                                <div class="accordion-title leading-none text-emerald-900 dark:text-surface-0 text-2xl font-normal mb-4 text-left">Patrimônio Cultural Imaterial do Município de Santarém</div>
                                            </div>
                                        </p-accordion-header>
                                        <p-accordion-content>
                                            <div class="accordion-copy text-surface-700 dark:text-surface-100 text-xl leading-normal text-left">
                                                <div class="mb-4">
                                                    <strong>Legislação:</strong> Lei Municipal nº 21.444, de 13 de dezembro de 2021.
                                                </div>
                                                <div class="mb-4">
                                                    <strong>Autoria:</strong> Vereador Carlos Martins.
                                                </div>
                                                <div>
                                                    <strong>Sobre o reconhecimento:</strong> Oficializa o orgulho da terra natal do artista, reconhecendo sua obra como pilar da cultura santarena. Este ato fortalece as raízes amazônicas de sua música e incentiva as novas gerações de músicos da Pérola do Tapajós.
                                                </div>
                                            </div>
                                        </p-accordion-content>
                                    </p-accordion-panel>
                                </p-accordion>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>`
})
export class FeaturesWidget {}
