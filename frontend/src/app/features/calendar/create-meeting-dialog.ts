import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MeetingApiService } from '../../core/api/meeting-api.service';
import { toApiError } from '../../core/http/api-error';
import { PersonSessionService } from '../../core/session/person-session.service';
import { ErrorBanner } from '../../shared/error-banner/error-banner';
import { NameChipsInput } from '../../shared/name-chips-input/name-chips-input';
import { MAX_YEAR, MIN_YEAR } from './month.util';

export interface CreateMeetingData {
  date: string | null;
}

@Component({
  selector: 'app-create-meeting-dialog',
  imports: [ReactiveFormsModule, NameChipsInput, ErrorBanner],
  template: `
    <h2>Create Meeting</h2>
    @if (error()) {
      <app-error-banner [message]="error()!" [retryable]="false" />
    }
    <form [formGroup]="form" (submit)="submit($event)" novalidate>
      <div class="field">
        <label for="meeting-title">Meeting title</label>
        <input id="meeting-title" type="text" maxlength="150" placeholder="e.g. Project Discussion" formControlName="title" />
        @if (fieldErrors()['title']) {
          <p class="field-error">{{ fieldErrors()['title'] }}</p>
        }
      </div>
      <div class="field">
        <label for="meeting-date">Date</label>
        <input id="meeting-date" type="date" [min]="minDate" [max]="maxDate" formControlName="date" />
        @if (fieldErrors()['date']) {
          <p class="field-error">{{ fieldErrors()['date'] }}</p>
        }
      </div>
      <div class="field">
        <label for="attendee-input">Attendees</label>
        <app-name-chips-input [(names)]="attendees" />
        @if (fieldErrors()['attendees']) {
          <p class="field-error">{{ fieldErrors()['attendees'] }}</p>
        }
      </div>
      <div class="dialog-actions">
        <button type="button" class="btn btn-ghost" (click)="ref.close()">Cancel</button>
        <button type="submit" class="btn btn-primary" [disabled]="saving()">Create Meeting</button>
      </div>
    </form>
  `,
})
export class CreateMeetingDialog {
  private readonly api = inject(MeetingApiService);
  private readonly session = inject(PersonSessionService);
  private readonly data = inject<CreateMeetingData>(DIALOG_DATA);
  protected readonly ref = inject<DialogRef<number>>(DialogRef);
  private readonly chips = viewChild.required(NameChipsInput);

  protected readonly minDate = `${MIN_YEAR}-01-01`;
  protected readonly maxDate = `${MAX_YEAR}-12-31`;
  protected readonly form = new FormGroup({
    title: new FormControl('', { nonNullable: true }),
    date: new FormControl(this.data.date ?? '', { nonNullable: true }),
  });
  // The creator starts as an attendee and may remove themself.
  protected readonly attendees = signal<string[]>(this.session.name() ? [this.session.name()!] : []);
  protected readonly fieldErrors = signal<Record<string, string>>({});
  protected readonly error = signal<string | null>(null);
  protected readonly saving = signal(false);

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.saving()) {
      return;
    }
    // Keep a name that was typed but not yet added.
    this.chips().commit();

    const title = this.form.controls.title.value.trim();
    const date = this.form.controls.date.value;
    const missing: Record<string, string> = {};
    if (!title) {
      missing['title'] = 'A title is required.';
    }
    if (!date) {
      missing['date'] = 'A date is required.';
    }
    this.fieldErrors.set(missing);
    this.error.set(null);
    if (!title || !date) {
      return;
    }

    this.saving.set(true);
    this.api.create({ title, date, attendees: this.attendees() }).subscribe({
      next: (meeting) => this.ref.close(meeting.id),
      error: (failure: unknown) => {
        this.saving.set(false);
        const apiError = toApiError(failure);
        this.fieldErrors.set(apiError.fieldErrors);
        this.error.set(apiError.message);
      },
    });
  }
}
