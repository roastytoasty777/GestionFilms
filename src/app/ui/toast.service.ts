import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private containerId = 'global-toast-container';

  private ensureContainer() {
    let container = document.getElementById(this.containerId);
    if (!container) {
      container = document.createElement('div');
      container.id = this.containerId;
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-atomic', 'true');
      container.style.position = 'fixed';
      container.style.top = '1rem';
      container.style.right = '1rem';
      container.style.zIndex = '1080';
      document.body.appendChild(container);
    }
    return container;
  }

  show(message: string, title?: string, type: 'success' | 'danger' | 'info' | 'warning' = 'info', delay = 3000) {
    const container = this.ensureContainer();

    const toastEl = document.createElement('div');
    toastEl.className = `toast align-items-center text-bg-${type} border-0`;
    toastEl.setAttribute('role', 'alert');
    toastEl.setAttribute('aria-live', 'assertive');
    toastEl.setAttribute('aria-atomic', 'true');

    const toastInner = document.createElement('div');
    toastInner.className = 'd-flex';

    const toastBody = document.createElement('div');
    toastBody.className = 'toast-body';
    toastBody.innerHTML = `<strong>${title || ''}</strong><div>${message}</div>`;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn-close btn-close-white me-2 m-auto';
    button.setAttribute('data-bs-dismiss', 'toast');
    button.setAttribute('aria-label', 'Close');

    toastInner.appendChild(toastBody);
    toastInner.appendChild(button);
    toastEl.appendChild(toastInner);
    container.appendChild(toastEl);

    // Use Bootstrap's toast JS if available
    // @ts-ignore
    const bsToastConstructor = (window as any).bootstrap?.Toast;
    if (bsToastConstructor) {
      // @ts-ignore
      const bsToast = new (window as any).bootstrap.Toast(toastEl, { delay });
      bsToast.show();
      toastEl.addEventListener('hidden.bs.toast', () => container.removeChild(toastEl));
      button.addEventListener('click', () => {
        try { bsToast.hide(); } catch (e) { /* ignore */ }
      });
    } else {
      // fallback: remove after delay
      setTimeout(() => {
        if (container.contains(toastEl)) container.removeChild(toastEl);
      }, delay);
    }
  }
}
