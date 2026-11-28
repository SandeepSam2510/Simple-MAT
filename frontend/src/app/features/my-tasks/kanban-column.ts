import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { Component, computed, input, output } from '@angular/core';
import { MyTask, STATUS_LABELS, TaskStatus } from '../../core/models/api.models';
import { EmptyState } from '../../shared/empty-state/empty-state';
import { TaskCard } from './task-card';

@Component({
  selector: 'app-kanban-column',
  imports: [CdkDropList, CdkDrag, TaskCard, EmptyState],
  template: `
    <h2><span class="dot" [class]="status()" aria-hidden="true"></span>{{ title() }}</h2>
    <div class="drop" cdkDropList [cdkDropListData]="status()" (cdkDropListDropped)="onDrop($event)">
      @for (task of tasks(); track task.id) {
        <app-task-card
          cdkDrag
          [cdkDragData]="task"
          [cdkDragDisabled]="busyIds().has(task.id)"
          [cdkDragStartDelay]="{ touch: 300, mouse: 0 }"
          [task]="task"
          [busy]="busyIds().has(task.id)"
          (statusChange)="moved.emit({ task: task, status: $event })"
        />
      } @empty {
        <app-empty-state message="No tasks" />
      }
    </div>
  `,
  host: { '[attr.data-status]': 'status()' },
  styles: `
    :host { display: flex; flex-direction: column; padding: 14px; background: #eef1f6; border-radius: 14px; }
    h2 { display: flex; align-items: center; gap: 8px; margin: 0 0 12px; font-size: 13.5px; text-transform: uppercase; }
    .dot { width: 9px; height: 9px; border-radius: 50%; }
    .dot.TO_DO { background: var(--amber); }
    .dot.IN_PROGRESS { background: var(--brand); }
    .dot.COMPLETED { background: var(--green); }
    .drop { flex: 1; min-height: 120px; border-radius: 10px; }
    .drop.cdk-drop-list-receiving, .drop.cdk-drop-list-dragging { background: #e2e9f3; }
  `,
})
export class KanbanColumn {
  readonly status = input.required<TaskStatus>();
  readonly tasks = input.required<MyTask[]>();
  readonly busyIds = input<ReadonlySet<number>>(new Set<number>());
  readonly moved = output<{ task: MyTask; status: TaskStatus }>();

  protected readonly title = computed(() => STATUS_LABELS[this.status()]);

  protected onDrop(event: CdkDragDrop<TaskStatus, TaskStatus, MyTask>): void {
    // Order inside a column is not saved.
    if (event.previousContainer !== event.container) {
      this.moved.emit({ task: event.item.data, status: this.status() });
    }
  }
}
