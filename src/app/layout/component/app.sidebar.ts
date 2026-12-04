import { Component, Input } from '@angular/core';
import { AppMenu } from './app.menu';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [AppMenu],
    template: ` <nav id="institutional-navigation" class="layout-sidebar" aria-label="Navegação institucional"
        [class.is-open]="open" [attr.inert]="open ? null : ''">
        <app-menu></app-menu>
    </nav>`
})
export class AppSidebar {
    @Input() open = false;
}
