import { Dialog } from '@angular/cdk/dialog';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, catchError, combineLatest, map, of, startWith, switchMap, tap } from 'rxjs';
import { MeetingApiService } from '../../core/api/meeting-api.service';
import { toApiError } from '../../core/http/api-error';
import { MeetingSummary } from '../../core/models/api.models';
import { DIALOG_CONFIG } from '../../shared/dialog/dialog-config';
import { ErrorBanner } from '../../shared/error-banner/error-banner';
import { CreateMeetingData, CreateMeetingDialog } from './create-meeting-dialog';
import { DaySheet, DaySheetData, DaySheetResult } from './day-sheet';
import { MonthGrid } from './month-grid';
import {
  YearMonth, addMonths, buildMonth, monthLabel, monthRange, parseMonthParam, toMonthParam, todayIso,
} from './month.util';

@Component({
  selector: 'app-calendar-page',
  imports: [MonthGrid, ErrorBanner],
  template: `
    <div class="toolbar">
      <div>
        <h1 class="page-title">Shared Calendar</h1>
        <p class="page-sub">Everyone sees the same calendar</p>
      </div>
      <div class="month-nav">
        @if (loading()) {
          <span class="loading">Loading…</span>
        }
        <button type="button" class="arrow" aria-label="Previous month" (click)="move(-1)">&lsaquo;</button>
        <h2 aria-live="polite">{{ label() }}</h2>
        <button type="button" class="arrow" aria-label="Next month" (click)="move(1)">&rsaquo;</button>
        <button type="button" class="btn btn-primary" (click)="openCreate(null)">+ New Meeting</button>
      </div>
    </div>
    @if (error()) {
      <app-error-banner [message]="error()!" (retry)="reload()" />
    }
    <app-month-grid
      [weeks]="weeks()"
      [meetings]="byDate()"
      [today]="today"
      [compact]="compact()"
      (dateSelected)="openCreate($event)"
      (meetingSelected)="openMeeting($event)"
      (moreSelected)="openDay($event)"
    />
  `,
  styles: `
    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 18px;
    }
    .page-title, .page-sub { margin: 0; }
    .month-nav { display: flex; align-items: center; gap: 8px; }
    .month-nav h2 { min-width: 140px; margin: 0; text-align: center; font-size: 16px; }
    .month-nav .btn { margin-left: 6px; }
    .arrow {
      width: 30px;
      height: 30px;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--surface);
      color: var(--ink-soft);
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
    }
    .loading { color: var(--ink-faint); font-size: 12.5px; }
    @media (max-width: 720px) {
      .month-nav { width: 100%; flex-wrap: wrap; justify-content: center; }
      .month-nav h2 { flex: 1; min-width: 0; }
      .arrow { width: 44px; height: 44px; }
      .month-nav .btn { width: 100%; margin-left: 0; }
    }
  `,
})
export class CalendarPage {
  private readonly api = inject(MeetingApiService);
  private readonly dialog = inject(Dialog);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly today = todayIso();
  private readonly reload$ = new Subject<void>();
  private readonly currentMonth: YearMonth = parseMonthParam(this.today.slice(0, 7)) ?? { year: 2000, month: 1 };

  protected readonly month = signal<YearMonth>(this.currentMonth);
  protected readonly meetings = signal<MeetingSummary[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly label = computed(() => monthLabel(this.month()));
  protected readonly weeks = computed(() => buildMonth(this.month()));
  protected readonly byDate = computed(() => {
    const grouped = new Map<string, MeetingSummary[]>();
    for (const meeting of this.meetings()) {
      grouped.set(meeting.date, [...(grouped.get(meeting.date) ?? []), meeting]);
    }
    return grouped;
  });
  protected readonly compact = toSignal(
    inject(BreakpointObserver).observe('(max-width: 720px)').pipe(map((state) => state.matches)),
    { initialValue: false },
  );

  constructor() {
    combineLatest([this.route.queryParamMap, this.reload$.pipe(startWith(undefined))])
      .pipe(
        map(([params]) => parseMonthParam(params.get('month')) ?? this.currentMonth),
        tap((month) => {
          if (toMonthParam(month) !== toMonthParam(this.month())) {
            this.meetings.set([]);
          }
          this.month.set(month);
          this.loading.set(true);
          this.error.set(null);
        }),
        // switchMap drops the response for a month the user has already left.
        switchMap((month) => {
          const { from, to } = monthRange(month);
          return this.api.listRange(from, to).pipe(
            catchError((failure: unknown) => {
              this.error.set(toApiError(failure).kind === 'unavailable'
                ? 'The server could not be reached.'
                : toApiError(failure).message);
              return of([] as MeetingSummary[]);
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((meetings) => {
        this.meetings.set(meetings);
        this.loading.set(false);
      });
  }

  protected reload(): void {
    this.reload$.next();
  }

  protected move(delta: number): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { month: toMonthParam(addMonths(this.month(), delta)) },
    });
  }

  protected openMeeting(id: number): void {
    void this.router.navigate(['/meetings', id]);
  }

  protected openCreate(date: string | null): void {
    this.dialog
      .open<number, CreateMeetingData>(CreateMeetingDialog, { ...DIALOG_CONFIG, data: { date }, ariaLabel: 'Create Meeting' })
      .closed.subscribe((id) => {
        if (id !== undefined) {
          this.openMeeting(id);
        }
      });
  }

  protected openDay(date: string): void {
    this.dialog
      .open<DaySheetResult, DaySheetData>(DaySheet, {
        ...DIALOG_CONFIG,
        data: { date, meetings: this.byDate().get(date) ?? [] },
        ariaLabel: 'Meetings on this date',
      })
      .closed.subscribe((result) => {
        if (result?.action === 'open') {
          this.openMeeting(result.meetingId);
        } else if (result?.action === 'create') {
          this.openCreate(date);
        }
      });
  }
}
