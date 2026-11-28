import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-error-banner',
  template: `
    <span>{{ message() }}</span>
    @if (retryable()) {
      <button type="button" class="btn btn-ghost btn-sm" (click)="retry.emit()">Try again</button>
    }
  `,
  host: { role: 'alert' },
  styles: `
    :host {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 16px;
      padding: 12px 16px;
      border-radius: 10px;
      background: var(--danger-tint);
      color: var(--danger);
      font-size: 14px;
    }
  `,
})
export class ErrorBanner {
  readonly message = input.required<string>();
  readonly retryable = input(true);
  readonly retry = output<void>();
}
