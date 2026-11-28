import { Component, input, output } from '@angular/core';
import { MeetingSummary } from '../../core/models/api.models';
import { avatarColor } from '../../shared/avatar/avatar-color';
import { formatDate } from '../../shared/date/date-format';
import { CalendarDay } from './month.util';

const MAX_PILLS = 2;

@Component({
  selector: 'app-month-grid',
  template: `
    <table [class.compact]="compact()">
      <thead>
        <tr>
          @for (weekday of weekdays; track weekday) {
            <th scope="col">{{ weekday }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (week of weeks(); track week[0].date) {
          <tr>
            @for (day of week; track day.date) {
              <td [class.today]="day.date === today()" [class.other]="!day.inMonth" [attr.data-date]="day.inMonth ? day.date : null">
                @if (day.inMonth) {
                  <button type="button" class="hit" [attr.aria-label]="hitLabel(day.date)" (click)="select(day.date)"></button>
                }
                <div class="content">
                  <span class="number">{{ day.day }}</span>
                  @if (day.inMonth) {
                    @if (compact()) {
                      @if (meetingsOn(day.date).length) {
                        <span class="dots" aria-hidden="true">
                          @for (meeting of meetingsOn(day.date).slice(0, 3); track meeting.id) {
                            <span class="dot"></span>
                          }
                        </span>
                      }
                    } @else {
                      @for (meeting of meetingsOn(day.date).slice(0, maxPills); track meeting.id) {
                        <button type="button" class="pill" [class]="color(meeting.createdBy)" [attr.title]="meeting.title" (click)="meetingSelected.emit(meeting.id)">
                          {{ meeting.title }}
                        </button>
                      }
                      @if (meetingsOn(day.date).length > maxPills) {
                        <button type="button" class="more" (click)="moreSelected.emit(day.date)">
                          +{{ meetingsOn(day.date).length - maxPills }} more
                        </button>
                      }
                    }
                  }
                </div>
              </td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    table { width: 100%; table-layout: fixed; border-collapse: collapse; }
    th, td { border: 1px solid var(--border); }
    th { padding: 10px 2px; background: var(--surface-soft); color: var(--ink-soft); font-size: 12px; text-transform: uppercase; }
    td { position: relative; height: 96px; padding: 0; vertical-align: top; background: var(--surface); }
    td.today { background: var(--brand-tint); }
    td.other .number { color: #c9cfdb; }
    .hit { position: absolute; inset: 0; width: 100%; border: none; background: transparent; cursor: pointer; }
    .hit:hover { background: rgba(44, 110, 142, 0.05); }
    .content { position: relative; pointer-events: none; padding: 8px; }
    .number { color: var(--ink-soft); font-size: 13px; font-weight: 600; }
    .pill, .more {
      display: block;
      width: 100%;
      margin-top: 6px;
      border: none;
      border-radius: 6px;
      padding: 3px 6px;
      overflow: hidden;
      text-align: left;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 10.5px;
      font-weight: 700;
      cursor: pointer;
      pointer-events: auto;
    }
    .more { background: none; color: var(--brand-dark); }
    .compact td { height: 56px; }
    .compact .content { padding: 6px 2px; text-align: center; }
    .compact th { font-size: 10px; }
    .dots { display: flex; justify-content: center; gap: 3px; margin-top: 8px; }
    .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--brand); }
  `,
})
export class MonthGrid {
  readonly weeks = input.required<CalendarDay[][]>();
  readonly meetings = input.required<Map<string, MeetingSummary[]>>();
  readonly today = input.required<string>();
  /** Narrow screens show dots instead of titles. */
  readonly compact = input(false);

  readonly dateSelected = output<string>();
  readonly meetingSelected = output<number>();
  readonly moreSelected = output<string>();

  protected readonly weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  protected readonly maxPills = MAX_PILLS;
  protected readonly color = avatarColor;

  protected meetingsOn(date: string): MeetingSummary[] {
    return this.meetings().get(date) ?? [];
  }

  protected hitLabel(date: string): string {
    const count = this.meetingsOn(date).length;
    if (this.compact() && count) {
      return `${formatDate(date)}, ${count} ${count === 1 ? 'meeting' : 'meetings'}`;
    }
    return `New meeting on ${formatDate(date)}`;
  }

  protected select(date: string): void {
    if (this.compact() && this.meetingsOn(date).length) {
      this.moreSelected.emit(date);
    } else {
      this.dateSelected.emit(date);
    }
  }
}
