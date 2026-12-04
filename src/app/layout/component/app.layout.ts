import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { AppTopbar } from './app.topbar';
import { FooterWidget } from '../../shared/footer';
import { AppFooter } from './app.footer';
import { LayoutService } from '../service/layout.service';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [CommonModule, RouterModule, AppTopbar, AppFooter, FooterWidget],
    template: `<div class="layout-wrapper" [ngClass]="containerClass">
        <app-topbar></app-topbar>
        <div class="layout-main-container">
            <div class="layout-main">
                <router-outlet></router-outlet>
            </div>
            @if (institutional) {
                <footer-widget />
            } @else if (!publicForm) {
                <app-footer />
            }
        </div>
        @if (publicForm) {
            <footer-widget />
        }
    </div> `
})
export class AppLayout {
    private readonly route = inject(ActivatedRoute);
    readonly institutional = this.route.snapshot.data['institutional'] === true;

    private readonly layoutService = inject(LayoutService);

    get publicForm(): boolean {
        return this.route.firstChild?.snapshot.data['publicForm'] === true;
    }

    get containerClass() {
        return {
            'institutional-layout': this.institutional,
            'layout-public-form': this.publicForm,
            'layout-static-open': !this.layoutService.isOverlay() && !this.layoutService.layoutState().staticMenuDesktopInactive
        };
    }
}
