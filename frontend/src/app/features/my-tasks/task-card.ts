import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MyTask, TaskStatus } from '../../core/models/api.models';
import { StatusSelect } from '../../shared/status-select/status-select';

@Component({
  selector: 'app-task-card',
  imports: [RouterLink, StatusSelect],
  template: `
    <a class="title break" [routerLink]="['/meetings', task().meetingId]" draggable="false">{{ task().title }}</a>
    <div class="meeting break">{{ task().meetingTitle }}</div>
    <!-- Pressing the select must not start a drag. -->
    <div class="control" (mousedown)="$event.stopPropagation()" (touchstart)="$event.stopPropagation()">
      <app-status-select
        [status]="task().status"
        [editable]="true"
        [disabled]="busy()"
        [label]="'Status of ' + task().title"
        (statusChange)="statusChange.emit($event)"
      />
    </div>
  `,
  host: { '[attr.data-task]': 'task().title' },
  styles: `
    :host {
      display: block;
      margin-bottom: 12px;
      padding: 14px 16px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 11px;
      box-shadow: var(--shadow);
      cursor: grab;
    }
    .title { display: block; color: var(--ink); font-size: 14px; font-weight: 600; text-decoration: none; }
    .title:hover { text-decoration: underline; }
    .meeting { margin: 4px 0 10px; color: var(--ink-soft); font-size: 12px; }
    .control { display: inline-block; }
  `,
})
export class TaskCard {
  readonly task = input.required<MyTask>();
  readonly busy = input(false);
  readonly statusChange = output<TaskStatus>();
}
