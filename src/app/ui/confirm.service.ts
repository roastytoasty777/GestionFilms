import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  confirm(message: string, title = 'Confirmation'): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      // Create modal element
      const modalId = `confirm-modal-${Math.random().toString(36).substr(2, 9)}`;
      const modalEl = document.createElement('div');
      modalEl.className = 'modal fade';
      modalEl.id = modalId;
      modalEl.innerHTML = `
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">${title}</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
              <p>${message}</p>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Annuler</button>
              <button id="confirm-ok-${modalId}" type="button" class="btn btn-danger">Confirmer</button>
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(modalEl);

      // Use bootstrap modal
      // @ts-ignore
      const modal = new (window as any).bootstrap.Modal(modalEl, { backdrop: 'static' });

      const cleanup = () => {
        try { (window as any).bootstrap.Modal.getInstance(modalEl)?.hide(); } catch {}
        modalEl.remove();
      };

      modalEl.addEventListener('hidden.bs.modal', () => {
        cleanup();
        resolve(false);
      }, { once: true });

      const okButton = document.getElementById(`confirm-ok-${modalId}`);
      okButton?.addEventListener('click', () => {
        resolve(true);
        cleanup();
      }, { once: true });

      modal.show();
    });
  }
}
