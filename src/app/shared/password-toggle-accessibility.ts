import type { PasswordPassThrough } from 'primeng/types/password';

function activateToggle(event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') {
        return;
    }

    const icon = event.currentTarget;
    if (!(icon instanceof SVGElement)) {
        return;
    }

    event.preventDefault();
    const input = icon.closest('p-password')?.querySelector('input');
    icon.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    input?.focus();
}

export const passwordToggleAccessibility = {
    maskIcon: { tabindex: 0, role: 'button', 'aria-label': 'Ocultar senha', onKeydown: activateToggle },
    unmaskIcon: { tabindex: 0, role: 'button', 'aria-label': 'Mostrar senha', onKeydown: activateToggle }
} satisfies PasswordPassThrough;
