import { Component, input, output } from '@angular/core';
import { STATUS_LABELS, TASK_STATUSES, TaskStatus } from '../../core/models/api.models';

/** Status chip. Editable as a native select, so it works by touch, keyboard, and screen reader. */
@Component({
  selector: 'app-status-select',
  template: `
    @if (editable()) {
      <select class="status" [class]="status()" [attr.aria-label]="label()" [disabled]="disabled()" (change)="onChange($event)">
        @for (option of statuses; track option) {
          <option [value]="option" [selected]="option === status()">{{ labels[option] }}</option>
        }
      </select>
    } @else {
      <span class="status" [class]="status()">{{ labels[status()] }}</span>
    }
  `,
  styles: `
    .status {
      display: inline-block;
      padding: 5px 11px;
      border-radius: 20px;
      border: 1px solid transparent;
      font-size: 12.5px;
      font-weight: 700;
    }
    select.status { cursor: pointer; }
    .TO_DO { background: var(--amber-tint); color: var(--amber-dark); }
    .IN_PROGRESS { background: var(--brand-tint); color: var(--brand-dark); }
    .COMPLETED { background: var(--green-tint); color: var(--green-dark); }
    @media (max-width: 720px) {
      select.status { min-height: 44px; font-size: 16px; }
    }
  `,
})
export class StatusSelect {
  readonly status = input.required<TaskStatus>();
  readonly editable = input(false);
  readonly disabled = input(false);
  readonly label = input('Status');
  readonly statusChange = output<TaskStatus>();

  protected readonly statuses = TASK_STATUSES;
  protected readonly labels = STATUS_LABELS;

  protected onChange(event: Event): void {
    this.statusChange.emit((event.target as HTMLSelectElement).value as TaskStatus);
  }
}
