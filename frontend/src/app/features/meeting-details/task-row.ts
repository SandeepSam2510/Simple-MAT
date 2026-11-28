import { Component, input, output } from '@angular/core';
import { Task, TaskStatus } from '../../core/models/api.models';
import { StatusSelect } from '../../shared/status-select/status-select';

@Component({
  selector: 'app-task-row',
  imports: [StatusSelect],
  template: `
    <div class="info">
      <div class="title break">{{ task().title }}</div>
      <div class="assignee break">Assigned to {{ task().assigneeName }}</div>
    </div>
    <div class="actions">
      <app-status-select
        [status]="task().status"
        [editable]="task().canChangeStatus"
        [disabled]="busy()"
        [label]="'Status of ' + task().title"
        (statusChange)="statusChange.emit($event)"
      />
      @if (canManage()) {
        <button type="button" class="btn btn-ghost btn-sm" [attr.aria-label]="'Edit ' + task().title" (click)="edit.emit()">Edit</button>
        <button type="button" class="btn btn-ghost btn-sm" [attr.aria-label]="'Delete ' + task().title" (click)="remove.emit()">Delete</button>
      }
    </div>
  `,
  host: { '[attr.data-task]': 'task().title' },
  styles: `
    :host {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      padding: 16px 22px;
      border-bottom: 1px solid var(--border);
    }
    .info { flex: 1; min-width: 160px; }
    .title { font-size: 14.5px; font-weight: 600; }
    .assignee { margin-top: 2px; color: var(--ink-soft); font-size: 12.5px; }
    .actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
    @media (max-width: 720px) {
      :host { padding: 14px; }
    }
  `,
})
export class TaskRow {
  readonly task = input.required<Task>();
  readonly canManage = input(false);
  readonly busy = input(false);
  readonly statusChange = output<TaskStatus>();
  readonly edit = output<void>();
  readonly remove = output<void>();
}
