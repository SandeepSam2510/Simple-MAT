import { Component, input, output } from '@angular/core';
import { Person, Task, TaskStatus, TaskWriteRequest } from '../../core/models/api.models';
import { EmptyState } from '../../shared/empty-state/empty-state';
import { TaskForm } from './task-form';
import { TaskRow } from './task-row';

@Component({
  selector: 'app-task-list',
  imports: [TaskRow, TaskForm, EmptyState],
  template: `
    @for (task of tasks(); track task.id) {
      @if (task.id === editingId()) {
        <app-task-form
          [attendees]="attendees()"
          [task]="task"
          [errors]="errors()"
          [saving]="saving()"
          (saved)="saved.emit({ task: task, request: $event })"
          (cancelled)="cancelled.emit()"
        />
      } @else {
        <app-task-row
          [task]="task"
          [canManage]="canManage()"
          [busy]="busyIds().has(task.id)"
          (statusChange)="statusChange.emit({ task: task, status: $event })"
          (edit)="edit.emit(task)"
          (remove)="remove.emit(task)"
        />
      }
    } @empty {
      <app-empty-state [message]="canManage() ? 'No tasks yet. Use “+ Add Task” to create one.' : 'No tasks yet.'" />
    }
  `,
})
export class TaskList {
  readonly tasks = input.required<Task[]>();
  readonly attendees = input.required<Person[]>();
  readonly canManage = input(false);
  readonly editingId = input<number | null>(null);
  readonly errors = input<Record<string, string>>({});
  readonly saving = input(false);
  readonly busyIds = input<ReadonlySet<number>>(new Set<number>());

  readonly saved = output<{ task: Task; request: TaskWriteRequest }>();
  readonly cancelled = output<void>();
  readonly edit = output<Task>();
  readonly remove = output<Task>();
  readonly statusChange = output<{ task: Task; status: TaskStatus }>();
}
