import { Component, inject } from '@angular/core';
import { ToastMessage, ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  template: `
    @for (message of toasts.messages(); track message.id) {
      <div class="toast" [class.error]="message.kind === 'error'">
        <button type="button" class="text" (click)="toasts.dismiss(message.id)">{{ message.text }}</button>
        @if (message.retry) {
          <button type="button" class="retry" (click)="retry(message)">Try again</button>
        }
      </div>
    }
  `,
  host: { 'aria-live': 'polite' },
  styles: `
    :host {
      position: fixed;
      right: 16px;
      bottom: 16px;
      z-index: 2000;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-width: min(360px, calc(100vw - 32px));
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 8px;
      border-radius: 10px;
      padding: 8px 10px;
      background: var(--green-dark);
      color: #fff;
      box-shadow: var(--shadow);
    }
    .toast button { border: none; background: none; color: inherit; cursor: pointer; min-height: 32px; }
    .text { flex: 1; text-align: left; }
    .toast .retry { border: 1px solid #fff; border-radius: 8px; padding: 4px 10px; font-weight: 700; }
    .toast.error { background: var(--danger); }
    @media (max-width: 720px) {
      :host { bottom: 80px; }
    }
  `,
})
export class Toast {
  protected readonly toasts = inject(ToastService);

  protected retry(message: ToastMessage): void {
    this.toasts.dismiss(message.id);
    message.retry?.();
  }
}
