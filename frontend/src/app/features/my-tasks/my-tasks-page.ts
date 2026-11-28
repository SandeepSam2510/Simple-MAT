import { CdkDropListGroup } from '@angular/cdk/drag-drop';
import { Component, computed, inject, signal } from '@angular/core';
import { MyTask, TASK_STATUSES, TaskStatus } from '../../core/models/api.models';
import { TaskApiService } from '../../core/api/task-api.service';
import { TaskStatusUpdater } from '../../core/api/task-status-updater';
import { PersonSessionService } from '../../core/session/person-session.service';
import { ErrorBanner } from '../../shared/error-banner/error-banner';
import { ToastService } from '../../shared/toast/toast.service';
import { KanbanColumn } from './kanban-column';

@Component({
  selector: 'app-my-tasks-page',
  imports: [CdkDropListGroup, KanbanColumn, ErrorBanner],
  providers: [TaskStatusUpdater],
  template: `
    <h1 class="page-title">My Tasks</h1>
    <p class="page-sub">Tasks assigned to {{ session.name() }}, across all meetings</p>
    @if (error()) {
      <app-error-banner [message]="error()!" (retry)="load()" />
    }
    @if (loaded()) {
      <div class="board" cdkDropListGroup>
        @for (column of columns(); track column.status) {
          <app-kanban-column
            [status]="column.status"
            [tasks]="column.tasks"
            [busyIds]="busyIds()"
            (moved)="move($event.task, $event.status)"
          />
        }
      </div>
    } @else if (!error()) {
      <p>Loading…</p>
    }
  `,
  styles: `
    .board { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
    @media (max-width: 720px) {
      .board { grid-template-columns: minmax(0, 1fr); }
    }
  `,
})
export class MyTasksPage {
  private readonly api = inject(TaskApiService);
  private readonly toast = inject(ToastService);
  protected readonly session = inject(PersonSessionService);

  protected readonly tasks = signal<MyTask[]>([]);
  protected readonly loaded = signal(false);
  protected readonly error = signal<string | null>(null);
  private readonly updater = inject(TaskStatusUpdater);
  protected readonly busyIds = this.updater.busyIds;
  protected readonly columns = computed(() =>
    TASK_STATUSES.map((status) => ({ status, tasks: this.tasks().filter((task) => task.status === status) })),
  );

  constructor() {
    this.load();
  }

  protected load(): void {
    this.error.set(null);
    this.api.myTasks().subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.loaded.set(true);
      },
      error: () => this.error.set('Your tasks could not be loaded.'),
    });
  }

  /** Moves the card at once and moves it back if saving fails. */
  move(task: MyTask, status: TaskStatus): void {
    this.updater.change(
      task,
      status,
      (shown) => this.setStatus(task.id, shown),
      (error) => {
        this.toast.error(error.message, error.kind === 'unavailable' ? () => this.moveById(task.id, status) : undefined);
        // Deleted or reassigned meanwhile: fetch the board again.
        if (error.kind === 'notFound' || error.kind === 'forbidden') {
          this.load();
        }
      },
    );
  }

  private moveById(taskId: number, status: TaskStatus): void {
    const task = this.tasks().find((candidate) => candidate.id === taskId);
    if (task) {
      this.move(task, status);
    }
  }

  private setStatus(taskId: number, status: TaskStatus): void {
    this.tasks.update((all) => all.map((task) => (task.id === taskId ? { ...task, status } : task)));
  }
}
