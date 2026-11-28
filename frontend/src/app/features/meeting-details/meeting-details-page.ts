import { Dialog } from '@angular/cdk/dialog';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, Observable, Subject, catchError, combineLatest, map, startWith, switchMap, tap } from 'rxjs';
import { MeetingApiService } from '../../core/api/meeting-api.service';
import { TaskApiService } from '../../core/api/task-api.service';
import { TaskStatusUpdater } from '../../core/api/task-status-updater';
import { ApiError, toApiError } from '../../core/http/api-error';
import { MeetingDetail, Task, TaskStatus, TaskWriteRequest } from '../../core/models/api.models';
import { Avatar } from '../../shared/avatar/avatar';
import { ConfirmData, ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { formatDate } from '../../shared/date/date-format';
import { DIALOG_CONFIG } from '../../shared/dialog/dialog-config';
import { ErrorBanner } from '../../shared/error-banner/error-banner';
import { taskCountLabel } from '../../shared/task-count/task-count';
import { ToastService } from '../../shared/toast/toast.service';
import { TaskForm } from './task-form';
import { TaskList } from './task-list';

@Component({
  selector: 'app-meeting-details-page',
  imports: [RouterLink, Avatar, ErrorBanner, TaskForm, TaskList],
  providers: [TaskStatusUpdater],
  template: `
    <a class="back" routerLink="/calendar">&larr; Back to calendar</a>
    @if (error()) {
      <app-error-banner [message]="error()!" (retry)="reload()" />
    }
    @if (notFound()) {
      <p>This meeting does not exist.</p>
    } @else if (meeting(); as m) {
      <section class="card head">
        <div class="head-row">
          <div class="grow">
            <h1 class="page-title break">{{ m.title }}</h1>
            <p class="date">{{ formatDate(m.date) }}</p>
          </div>
          <span class="count">{{ taskCountLabel(m.tasks.length) }}</span>
        </div>
        <div class="attendees">
          <div class="faces">
            @for (person of m.attendees; track person.id) {
              <app-avatar [name]="person.name" />
            }
          </div>
          <ul aria-label="Attendees">
            @for (person of m.attendees; track person.id) {
              <li class="break">{{ person.name }}</li>
            }
          </ul>
        </div>
      </section>

      <section class="card">
        <div class="tasks-head">
          <h2>Tasks</h2>
          @if (m.canManageTasks) {
            <button type="button" class="btn btn-primary btn-sm" (click)="startAdd()">+ Add Task</button>
          }
        </div>
        @if (adding() && m.canManageTasks) {
          <app-task-form
            [attendees]="m.attendees"
            [errors]="formErrors()"
            [saving]="saving()"
            (saved)="add($event)"
            (cancelled)="closeForms()"
          />
        }
        <app-task-list
          [tasks]="m.tasks"
          [attendees]="m.attendees"
          [canManage]="m.canManageTasks"
          [editingId]="editingId()"
          [errors]="formErrors()"
          [saving]="saving()"
          [busyIds]="busyIds()"
          (saved)="update($event.task, $event.request)"
          (cancelled)="closeForms()"
          (edit)="startEdit($event)"
          (remove)="confirmRemove($event)"
          (statusChange)="changeStatus($event.task, $event.status)"
        />
      </section>
    } @else if (!error()) {
      <p>Loading…</p>
    }
  `,
  styles: `
    .back { display: inline-block; margin-bottom: 14px; color: var(--ink-soft); font-size: 13px; }
    .head { margin-bottom: 20px; padding: 22px; }
    .head-row { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px; }
    .grow { flex: 1; min-width: 0; }
    .date { margin: 0; color: var(--ink-soft); font-size: 14px; }
    .count {
      padding: 5px 12px;
      border-radius: 20px;
      background: var(--brand-tint);
      color: var(--brand-dark);
      font-size: 12.5px;
      font-weight: 700;
    }
    .attendees { display: flex; align-items: center; flex-wrap: wrap; gap: 18px; margin-top: 14px; }
    .faces { display: flex; gap: 8px; padding-left: 8px; }
    .faces app-avatar { width: 26px; height: 26px; margin-left: -8px; border: 2px solid #fff; font-size: 11px; }
    ul { display: flex; flex-wrap: wrap; list-style: none; margin: 0; padding: 0; color: var(--ink-soft); font-size: 13px; }
    li + li::before { content: '•'; margin: 0 6px; }
    .tasks-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 22px;
      border-bottom: 1px solid var(--border);
    }
    .tasks-head h2 { margin: 0; font-size: 15px; }
    @media (max-width: 720px) {
      .head { padding: 16px; }
      .tasks-head { padding: 14px; }
    }
  `,
})
export class MeetingDetailsPage {
  private readonly meetings = inject(MeetingApiService);
  private readonly tasks = inject(TaskApiService);
  private readonly dialog = inject(Dialog);
  private readonly toast = inject(ToastService);

  protected readonly formatDate = formatDate;
  protected readonly taskCountLabel = taskCountLabel;
  private readonly updater = inject(TaskStatusUpdater);
  private readonly reload$ = new Subject<void>();
  private meetingId = 0;

  protected readonly meeting = signal<MeetingDetail | null>(null);
  protected readonly notFound = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly adding = signal(false);
  protected readonly editingId = signal<number | null>(null);
  protected readonly formErrors = signal<Record<string, string>>({});
  protected readonly saving = signal(false);
  protected readonly busyIds = this.updater.busyIds;

  constructor() {
    const route = inject(ActivatedRoute);
    combineLatest([route.paramMap, this.reload$.pipe(startWith(undefined))])
      .pipe(
        map(([params]) => Number(params.get('id'))),
        tap((id) => {
          if (id !== this.meetingId) {
            this.meeting.set(null);
            this.closeForms();
          }
          this.meetingId = id;
          this.error.set(null);
          this.notFound.set(!Number.isSafeInteger(id) || id <= 0);
        }),
        switchMap((id) =>
          this.notFound()
            ? EMPTY
            : this.meetings.get(id).pipe(
                catchError((failure: unknown) => {
                  const apiError = toApiError(failure);
                  if (apiError.kind === 'notFound') {
                    this.notFound.set(true);
                  } else {
                    this.error.set('The meeting could not be loaded.');
                  }
                  return EMPTY;
                }),
              ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((meeting) => this.meeting.set(meeting));
  }

  protected reload(): void {
    this.reload$.next();
  }

  protected startAdd(): void {
    this.closeForms();
    this.adding.set(true);
  }

  protected startEdit(task: Task): void {
    this.closeForms();
    this.editingId.set(task.id);
  }

  protected closeForms(): void {
    this.adding.set(false);
    this.editingId.set(null);
    this.formErrors.set({});
    this.saving.set(false);
  }

  protected add(request: TaskWriteRequest): void {
    this.save(this.tasks.add(this.meetingId, request), 'Task added');
  }

  protected update(task: Task, request: TaskWriteRequest): void {
    this.save(this.tasks.update(this.meetingId, task.id, request), 'Task saved');
  }

  protected confirmRemove(task: Task): void {
    this.dialog
      .open<boolean, ConfirmData>(ConfirmDialog, {
        ...DIALOG_CONFIG,
        ariaLabel: 'Delete task',
        data: { title: 'Delete task?', message: `“${task.title}” will be removed.`, confirmLabel: 'Delete task' },
      })
      .closed.subscribe((confirmed) => {
        if (confirmed) {
          this.remove(task);
        }
      });
  }

  private remove(task: Task): void {
    this.tasks.remove(this.meetingId, task.id).subscribe({
      next: () => {
        this.toast.success('Task deleted');
        this.reload();
      },
      error: (failure: unknown) => this.fail(toApiError(failure), () => this.remove(task)),
    });
  }

  /** Shows the new status at once and puts the old one back if saving fails. */
  protected changeStatus(task: Task, status: TaskStatus): void {
    this.updater.change(
      task,
      status,
      (shown) => this.setStatus(task.id, shown),
      (error) => this.fail(error, () => this.changeStatusById(task.id, status)),
    );
  }

  private changeStatusById(taskId: number, status: TaskStatus): void {
    const task = this.meeting()?.tasks.find((candidate) => candidate.id === taskId);
    if (task) {
      this.changeStatus(task, status);
    }
  }

  private save(request: Observable<Task>, message: string): void {
    this.saving.set(true);
    this.formErrors.set({});
    request.subscribe({
      next: () => {
        this.closeForms();
        this.toast.success(message);
        this.reload();
      },
      error: (failure: unknown) => {
        this.saving.set(false);
        const apiError = toApiError(failure);
        if (apiError.kind === 'validation') {
          this.formErrors.set(apiError.fieldErrors);
        }
        // The form stays open, so saving again is the retry.
        this.fail(apiError);
      },
    });
  }

  private fail(apiError: ApiError, retry?: () => void): void {
    this.toast.error(apiError.message, apiError.kind === 'unavailable' ? retry : undefined);
    // The page is out of date, so fetch it again.
    if (apiError.kind === 'forbidden' || apiError.kind === 'notFound') {
      this.closeForms();
      this.reload();
    }
  }

  private setStatus(taskId: number, status: TaskStatus): void {
    this.meeting.update((meeting) =>
      meeting && { ...meeting, tasks: meeting.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)) },
    );
  }
}
