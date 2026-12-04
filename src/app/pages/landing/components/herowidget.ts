import { Component } from '@angular/core';
import { RouterModule } from '@angular/router'; // Necessário para o routerLink
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';

@Component({
    selector: 'hero-widget',
    standalone: true,
    imports: [ButtonModule, RippleModule, RouterModule],
    styles: [`
        #hero {
            clip-path: ellipse(150% 87% at 93% 13%);
        }

        @media (width < 768px) {
            #hero {
                padding: 20px 20px 28px;
                clip-path: ellipse(150% 100% at 50% 0%);
            }

            .hero-copy {
                margin-inline: 0;
            }

            h1 {
                margin-bottom: 0;
                font-size: clamp(24px, 12px + 3.75vw, 28px);
                line-height: 1.2;
            }

            h1 span {
                font-size: 20px;
            }

            p {
                margin: 12px 0 0;
                font-size: 16px;
                line-height: 1.5;
            }

            button {
                min-height: 44px;
                margin-top: 16px;
            }

            .hero-logo {
                justify-content: flex-end;
                margin-top: 12px;
            }

            .hero-logo img {
                width: clamp(160px, 42vw, 180px);
                height: auto;
            }
        }
    `],
    template: `
        <div
            id="hero"
            class="flex flex-col pt-6 px-6 lg:px-0 overflow-hidden mt-[50px]"
            style="background: linear-gradient(0deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.2)), radial-gradient(77.36% 256.97% at 77.36% 57.52%, rgb(238, 239, 175) 0%, rgb(195, 227, 250) 100%)"
        >
            <div class="institutional-container">
                <div class="hero-copy mx-6 md:mx-20 lg:mx-0 mt-0 md:mt-6">
                    <h1 class="text-6xl font-bold text-gray-900 leading-tight dark:!text-gray-700">
                        <span class="font-light block">Bem-vindo ao</span>
                        Instituto Sebastião Tapajós
                    </h1>
                    <p class="font-normal text-2xl leading-normal md:mt-4 text-gray-700 dark:text-gray-700">
                        Preservando o legado do violão amazônico e inspirando o futuro através da cultura e da sustentabilidade.
                    </p>
                    <button
                        pButton
                        pRipple
                        [rounded]="true"
                        type="button"
                        label="Onde estamos"
                        class="max-md:text-[14px]! md:text-xl! mt-8 px-4!"
                        routerLink="/localizacao">
                    </button>
                </div>
                <div class="hero-logo flex justify-center md:justify-end">
                    <img src="assets/images/logo-ist.png" alt="Hero Image" class="w-9/12 md:w-auto" />
                </div>
            </div>
        </div>
    `
})
export class HeroWidget {}
