import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { RippleModule } from 'primeng/ripple';
import { StyleClassModule } from 'primeng/styleclass';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { AppTopbar } from 'src/app/layout/component/app.topbar';
import { HeroWidget } from './components/herowidget';
import { FeaturesWidget } from './components/featureswidget';
import { HighlightsWidget } from './components/highlightswidget';
import { PricingWidget } from './components/pricingwidget';
import { FooterWidget } from 'src/app/shared/footer';

@Component({
    selector: 'app-landing',
    standalone: true,
    imports: [RouterModule, AppTopbar, HeroWidget, FeaturesWidget, HighlightsWidget, PricingWidget, FooterWidget, RippleModule, StyleClassModule, ButtonModule, DividerModule],
    template: `
        <div class="bg-surface-0 dark:bg-surface-900">
            <div id="home" class="overflow-hidden">
                <app-topbar />
                <hero-widget />
                <!-- banner do festival de violões -->
                <section class="institutional-container mx-6 my-8 md:mx-20" aria-labelledby="festival-cta-title">
                    <img src="/assets/images/eventos/festival-violoes-banner-final.webp" alt="II Festival de Violões Sebastião Tapajós" class="block h-auto w-full" />
                </section>
                <!-- banner do festival de violões -->
                <features-widget />
                <pricing-widget />
                <highlights-widget />
                <footer-widget />
            </div>
        </div>
    `
})
export class Landing {}
