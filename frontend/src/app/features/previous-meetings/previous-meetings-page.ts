import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MeetingApiService } from '../../core/api/meeting-api.service';
import { MeetingSummary } from '../../core/models/api.models';
import { avatarColor } from '../../shared/avatar/avatar-color';
import { formatDate } from '../../shared/date/date-format';
import { EmptyState } from '../../shared/empty-state/empty-state';
import { ErrorBanner } from '../../shared/error-banner/error-banner';
import { taskCountLabel } from '../../shared/task-count/task-count';

@Component({
  selector: 'app-previous-meetings-page',
  imports: [RouterLink, EmptyState, ErrorBanner],
  template: `
    <h1 class="page-title">Previous Meetings</h1>
    <p class="page-sub">Every meeting stored in the shared workspace</p>
    @if (error()) {
      <app-error-banner [message]="error()!" (retry)="load()" />
    }
    @if (meetings(); as list) {
      <ul class="card">
        @for (meeting of list; track meeting.id) {
          <li>
            <a [routerLink]="['/meetings', meeting.id]">
              <span class="icon" [class]="color(meeting.createdBy)" aria-hidden="true">{{ day(meeting.date) }}</span>
              <span class="info">
                <span class="title break">{{ meeting.title }}</span>
                <span class="date">{{ formatDate(meeting.date) }}</span>
              </span>
              <span class="count">{{ taskCountLabel(meeting.taskCount) }}</span>
            </a>
          </li>
        } @empty {
          <li><app-empty-state message="No meetings yet." /></li>
        }
      </ul>
    } @else if (!error()) {
      <p>Loading…</p>
    }
  `,
  styles: `
    ul { list-style: none; margin: 0; padding: 0; }
    li + li { border-top: 1px solid var(--border); }
    a { display: flex; align-items: center; gap: 16px; padding: 16px 22px; color: inherit; text-decoration: none; }
    a:hover { background: var(--surface-soft); }
    .icon {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 40px;
      height: 40px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 700;
    }
    .info { display: flex; flex: 1; flex-direction: column; min-width: 0; }
    .title { font-size: 14.5px; font-weight: 600; }
    .date { margin-top: 2px; color: var(--ink-soft); font-size: 12.5px; }
    .count { flex-shrink: 0; color: var(--ink-soft); font-size: 13px; font-weight: 600; }
    @media (max-width: 720px) {
      a { gap: 10px; padding: 14px; }
    }
  `,
})
export class PreviousMeetingsPage {
  private readonly api = inject(MeetingApiService);

  protected readonly formatDate = formatDate;
  protected readonly taskCountLabel = taskCountLabel;
  protected readonly color = avatarColor;
  protected readonly meetings = signal<MeetingSummary[] | null>(null);
  protected readonly error = signal<string | null>(null);

  constructor() {
    this.load();
  }

  protected load(): void {
    this.error.set(null);
    this.api.listAll().subscribe({
      next: (meetings) => this.meetings.set(meetings),
      error: () => this.error.set('Meetings could not be loaded.'),
    });
  }

  protected day(date: string): number {
    return Number(date.slice(8));
  }
}
