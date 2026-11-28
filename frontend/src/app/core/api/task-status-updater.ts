import { Injectable, inject, signal } from '@angular/core';
import { ApiError, toApiError } from '../http/api-error';
import { TaskStatus } from '../models/api.models';
import { TaskApiService } from './task-api.service';

/**
 * Saves status changes for one page: shows the new status at once and puts the old one back if
 * saving fails. Provide it per component.
 */
@Injectable()
export class TaskStatusUpdater {
  private readonly api = inject(TaskApiService);
  private readonly busy = signal<ReadonlySet<number>>(new Set());
  /** Tasks being saved right now. */
  readonly busyIds = this.busy.asReadonly();

  change(
    task: { id: number; status: TaskStatus },
    status: TaskStatus,
    show: (status: TaskStatus) => void,
    failed: (error: ApiError) => void,
  ): void {
    if (task.status === status || this.busy().has(task.id)) {
      return;
    }
    const previous = task.status;
    show(status);
    this.setBusy(task.id, true);
    this.api.changeStatus(task.id, status).subscribe({
      next: () => this.setBusy(task.id, false),
      error: (failure: unknown) => {
        this.setBusy(task.id, false);
        show(previous);
        failed(toApiError(failure));
      },
    });
  }

  private setBusy(taskId: number, busy: boolean): void {
    this.busy.update((ids) => {
      const next = new Set(ids);
      if (busy) {
        next.add(taskId);
      } else {
        next.delete(taskId);
      }
      return next;
    });
  }
}
