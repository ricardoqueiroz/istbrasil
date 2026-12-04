import { Component } from '@angular/core';
import { DividerModule } from 'primeng/divider';

@Component({
    selector: 'highlights-widget',
    imports: [DividerModule],
    styles: [`
        @media (width < 1024px) {
            #pricing {
                --section-inset: 16px;
                --section-spacing: 16px;
                --section-title: 22px;
                --section-subtitle: 14px;
                --card-title: 18px;
                --list-text: 14px;
                --card-gap: 12px;
                margin: var(--section-spacing) 0;
                padding: var(--section-inset);
                background: #f3f8f5;
            }

            .tourism-heading {
                margin-bottom: 12px;
            }

            .tourism-heading > div {
                font-size: var(--section-title);
                line-height: 1.2;
            }

            .tourism-heading > span {
                font-size: var(--section-subtitle);
                line-height: 1.4;
            }

            .tourism-grid {
                grid-template-columns: minmax(0, 1fr);
                gap: var(--card-gap);
                margin-top: 0;
            }

            .tourism-grid > div {
                grid-column: auto;
                margin: 0;
                padding: 0;
            }

            .tourism-grid a {
                display: block;
                height: 100%;
            }

            .pricing-card {
                padding: 12px;
                background: var(--p-content-background);
            }

            .pricing-card > div:first-child {
                margin: 0 0 10px;
                font-size: var(--card-title);
                line-height: 1.2;
            }

            .pricing-card img {
                width: min(100%, 220px);
                height: auto;
            }

            .card-spacer {
                display: none;
            }

            p-divider {
                --p-divider-horizontal-margin: 10px 0;
                --p-divider-horizontal-padding: 0;
                background: transparent;
            }

            .pricing-card ul {
                gap: 6px;
                margin: 0;
                padding: 0;
            }

            .pricing-card li {
                display: flex;
                align-items: baseline;
                gap: 8px;
                padding: 0;
            }

            .pricing-card li :is(i, span) {
                font-size: var(--list-text);
                line-height: 1.4;
            }

            .pricing-card li i {
                flex-shrink: 0;
                margin: 0;
            }

            :host-context(.app-dark) #pricing {
                background: var(--color-slate-900);
            }
        }

        @media (768px <= width < 1024px) {
            #pricing {
                --section-inset: 20px;
                --section-spacing: 24px;
                --section-title: 26px;
                --section-subtitle: 16px;
                --card-title: 20px;
                --list-text: 15px;
                --card-gap: 16px;
            }

            .tourism-grid {
                grid-template-columns: repeat(3, minmax(0, 1fr));
            }
        }
    `],
    template: `
        <div id="pricing" class="institutional-container py-6 px-6 lg:px-20 my-2 md:my-6">
            <div class="tourism-heading text-center mb-6">
                <div class="text-emerald-900 dark:text-surface-0 font-normal mb-2 text-4xl">Conheça Santarém</div>
                <span class="text-muted-color text-2xl">Ecoturismo, cultura e negócios</span>
            </div>

            <div class="tourism-grid grid grid-cols-12 gap-4 justify-between mt-20 md:mt-0">
                <div class="col-span-12 lg:col-span-4 p-0 md:p-4 lg:p-0">
                    <a href="https://turismo.santarem.pa.gov.br/" target="_blank" rel="noopener noreferrer" class="no-underline">
                        <div class="p-4 flex flex-col border-surface-200 dark:border-surface-600 pricing-card border-2 hover:border-primary duration-300 transition-all h-full" style="border-radius: 10px">
                            <div class="text-emerald-900 dark:text-surface-0 text-center my-8 text-3xl">Santarém</div>
                            <img src="/assets/images/alter.png" class="w-10/12 mx-auto" alt="Alter do Chão" />
                            <div class="card-spacer my-8 flex flex-col items-center gap-4"></div>
                            <p-divider class="w-full bg-surface-200"></p-divider>
                            <ul class="my-8 list-none p-0 flex text-emerald-900 dark:text-surface-0 flex-col px-8">
                                <li class="py-2">
                                    <i class="pi pi-fw pi-check text-xl text-cyan-500 mr-2"></i>
                                    <span class="text-xl leading-normal">Ilha do Amor</span>
                                </li>
                                <li class="py-2">
                                    <i class="pi pi-fw pi-check text-xl text-cyan-500 mr-2"></i>
                                    <span class="text-xl leading-normal">Encontro das Águas</span>
                                </li>
                                <li class="py-2">
                                    <i class="pi pi-fw pi-check text-xl text-cyan-500 mr-2"></i>
                                    <span class="text-xl leading-normal">Festividade do Sairé</span>
                                </li>
                                <li class="py-2">
                                    <i class="pi pi-fw pi-check text-xl text-cyan-500 mr-2"></i>
                                    <span class="text-xl leading-normal">Vila de Alter do Chão</span>
                                </li>
                            </ul>
                        </div>
                    </a>
                </div>

                <div class="col-span-12 lg:col-span-4 p-0 md:p-4 lg:p-0 mt-6 md:mt-0">
                    <a href="https://www.facebook.com/p/Centro-de-Conven%C3%A7%C3%B5es-de-Santar%C3%A9m-Sebasti%C3%A3o-Tapaj%C3%B3s-61565020076617/" target="_blank" rel="noopener noreferrer" class="no-underline">
                        <div class="p-4 flex flex-col border-surface-200 dark:border-surface-600 pricing-card border-2 hover:border-primary duration-300 transition-all h-full" style="border-radius: 10px">
                            <div class="text-emerald-900 dark:text-surface-0 text-center my-8 text-3xl">Centro de Convenções</div>
                            <img src="/assets/images/centro-convencoes.png" class="w-10/12 mx-auto" alt="Centro de Convenções" />
                            <div class="card-spacer my-8 flex flex-col items-center gap-4"></div>
                            <p-divider class="w-full bg-surface-200"></p-divider>
                            <ul class="my-8 list-none p-0 flex text-emerald-900 dark:text-surface-0 flex-col px-8">
                                <li class="py-2">
                                    <i class="pi pi-fw pi-check text-xl text-cyan-500 mr-2"></i>
                                    <span class="text-xl leading-normal">Polo de Negócios e Cultura</span>
                                </li>
                                <li class="py-2">
                                    <i class="pi pi-fw pi-check text-xl text-cyan-500 mr-2"></i>
                                    <span class="text-xl leading-normal">Visibilidade Regional e Nacional</span>
                                </li>
                                <li class="py-2">
                                    <i class="pi pi-fw pi-check text-xl text-cyan-500 mr-2"></i>
                                    <span class="text-xl leading-normal">Localização Estratégica</span>
                                </li>
                                <li class="py-2">
                                    <i class="pi pi-fw pi-check text-xl text-cyan-500 mr-2"></i>
                                    <span class="text-xl leading-normal">Espaço Amplo e Confortável</span>
                                </li>
                            </ul>
                        </div>
                    </a>
                </div>

                <div class="col-span-12 lg:col-span-4 p-0 md:p-4 lg:p-0 mt-6 md:mt-0">
                    <a href="https://www.gov.br/icmbio/pt-br/assuntos/biodiversidade/unidade-de-conservacao/unidades-de-biomas/amazonia/lista-de-ucs/flona-do-tapajos" target="_blank" rel="noopener noreferrer" class="no-underline">
                        <div class="p-4 flex flex-col border-surface-200 dark:border-surface-600 pricing-card border-2 hover:border-primary duration-300 transition-all h-full" style="border-radius: 10px">
                            <div class="text-emerald-900 dark:text-surface-0 text-center my-8 text-3xl">Floresta Nacional do Tapajós</div>
                            <img src="/assets/images/sumauma.png" class="w-10/12 mx-auto" alt="Sumaúma" />
                            <div class="card-spacer my-8 flex flex-col items-center gap-4"></div>
                            <p-divider class="w-full bg-surface-200"></p-divider>
                            <ul class="my-8 list-none p-0 flex text-emerald-900 dark:text-surface-0 flex-col px-8">
                                <li class="py-2">
                                    <i class="pi pi-fw pi-check text-xl text-cyan-500 mr-2"></i>
                                    <span class="text-xl leading-normal">Igarapés de águas claras</span>
                                </li>
                                <li class="py-2">
                                    <i class="pi pi-fw pi-check text-xl text-cyan-500 mr-2"></i>
                                    <span class="text-xl leading-normal">Sumaúma (Árvore da Vida)</span>
                                </li>
                                <li class="py-2">
                                    <i class="pi pi-fw pi-check text-xl text-cyan-500 mr-2"></i>
                                    <span class="text-xl leading-normal">Visitas às comunidades</span>
                                </li>
                                <li class="py-2">
                                    <i class="pi pi-fw pi-check text-xl text-cyan-500 mr-2"></i>
                                    <span class="text-xl leading-normal">Culinária Regional</span>
                                </li>
                            </ul>
                        </div>
                    </a>
                </div>
            </div>
        </div>
    `
})
export class HighlightsWidget {}
