import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: '{{ message() }}',
  styles: `
    :host {
      display: block;
      padding: 28px 12px;
      text-align: center;
      color: var(--ink-faint);
      font-size: 13px;
    }
  `,
})
export class EmptyState {
  readonly message = input.required<string>();
}
