import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject } from '@angular/core';
import { MeetingSummary } from '../../core/models/api.models';
import { formatDate } from '../../shared/date/date-format';

export interface DaySheetData {
  date: string;
  meetings: MeetingSummary[];
}

export type DaySheetResult = { action: 'open'; meetingId: number } | { action: 'create' };

/** The meetings of one date. */
@Component({
  selector: 'app-day-sheet',
  template: `
    <h2>{{ title }}</h2>
    <ul>
      @for (meeting of data.meetings; track meeting.id) {
        <li>
          <button type="button" class="row break" (click)="ref.close({ action: 'open', meetingId: meeting.id })">
            {{ meeting.title }}
          </button>
        </li>
      }
    </ul>
    <div class="dialog-actions">
      <button type="button" class="btn btn-ghost" (click)="ref.close()">Close</button>
      <button type="button" class="btn btn-primary" (click)="ref.close({ action: 'create' })">+ New meeting</button>
    </div>
  `,
  styles: `
    ul { list-style: none; margin: 0 0 20px; padding: 0; }
    .row {
      width: 100%;
      min-height: 44px;
      margin-bottom: 8px;
      padding: 10px 14px;
      border: 1px solid var(--border);
      border-radius: 9px;
      background: var(--surface-soft);
      text-align: left;
      font-weight: 600;
      cursor: pointer;
    }
  `,
})
export class DaySheet {
  protected readonly data = inject<DaySheetData>(DIALOG_DATA);
  protected readonly ref = inject<DialogRef<DaySheetResult>>(DialogRef);
  protected readonly title = formatDate(this.data.date);
}
