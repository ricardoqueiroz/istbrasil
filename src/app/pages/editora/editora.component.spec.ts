import { provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { EditoraComponent } from './editora.component';

describe('EditoraComponent', () => {
    it('apresenta o conteúdo institucional da Editora', () => {
        TestBed.configureTestingModule({
            imports: [EditoraComponent],
            providers: [provideZoneChangeDetection(), provideNoopAnimations(), provideRouter([])]
        });
        const fixture = TestBed.createComponent(EditoraComponent);
        fixture.detectChanges();

        const element: HTMLElement = fixture.nativeElement;
        expect(element.querySelector('h1')?.textContent).toContain('IST Editora');
        expect(element.textContent).toContain('A Voz e a Memória da Amazônia');
        expect(element.textContent).toContain('Nossa Linha Editorial');
        expect(element.querySelector('footer-widget')).not.toBeNull();
    });
});
