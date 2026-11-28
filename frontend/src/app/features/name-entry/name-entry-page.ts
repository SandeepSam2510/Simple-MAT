import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PersonApiService } from '../../core/api/person-api.service';
import { toApiError } from '../../core/http/api-error';
import { PersonSessionService } from '../../core/session/person-session.service';
import { ErrorBanner } from '../../shared/error-banner/error-banner';

@Component({
  selector: 'app-name-entry-page',
  imports: [ReactiveFormsModule, ErrorBanner],
  template: `
    <main>
      <div class="panel card">
        <div class="mark" aria-hidden="true">M</div>
        <h1>Welcome to Meeting Action Tracker</h1>
        <p class="sub">Enter your name to see your meetings and tasks</p>
        @if (error()) {
          <app-error-banner [message]="error()!" [retryable]="false" />
        }
        <form (submit)="submit($event)" novalidate>
          <div class="field">
            <label for="name">Your name</label>
            <input id="name" type="text" maxlength="60" placeholder="e.g. Sheba" autocomplete="name" [formControl]="name" />
            @if (showRequired()) {
              <p class="field-error">Please enter your name.</p>
            }
          </div>
          <button type="submit" class="btn btn-primary continue" [disabled]="saving()">Continue</button>
        </form>
        <p class="hint">No password needed — Meeting Action Tracker uses your name to find your meetings and tasks.</p>
        <div class="people">
          @for (person of examples; track person.name) {
            <button type="button" [class]="'person ' + person.color" [disabled]="saving()" (click)="useName(person.name)">
              <span class="dot" aria-hidden="true">{{ person.name[0] }}</span>{{ person.name }}
            </button>
          }
        </div>
        <p class="hint small">Try any of these names, or type your own, to see the shared workspace.</p>
      </div>
    </main>
  `,
  styles: `
    main {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100dvh;
      padding: 16px;
      background:
        radial-gradient(circle at 12% 18%, rgba(90, 85, 201, 0.16), transparent 42%),
        radial-gradient(circle at 88% 14%, rgba(214, 64, 123, 0.14), transparent 40%),
        radial-gradient(circle at 90% 88%, rgba(191, 138, 30, 0.14), transparent 40%),
        radial-gradient(circle at 8% 86%, rgba(44, 110, 142, 0.12), transparent 40%),
        linear-gradient(180deg, #f6f7fb, #eef1f6);
    }
    .panel { width: 100%; max-width: 400px; padding: 44px 40px; text-align: center; }
    .mark {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 52px;
      height: 52px;
      margin: 0 auto 18px;
      border-radius: 14px;
      background: linear-gradient(135deg, var(--brand), var(--indigo));
      color: #fff;
      font-size: 22px;
      font-weight: 700;
      box-shadow: 0 8px 20px rgba(90, 85, 201, 0.25);
    }
    h1 { margin: 0 0 6px; font-size: 22px; }
    .sub { margin: 0 0 28px; color: var(--ink-soft); font-size: 14px; }
    .field { text-align: left; }
    .continue { width: 100%; background: linear-gradient(135deg, var(--brand), var(--indigo)); }
    .hint { margin: 20px 0 0; color: var(--ink-faint); font-size: 12px; }
    .hint.small { margin-top: 14px; }
    .people { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
    .person {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 12px 5px 6px;
      border: none;
      border-radius: 20px;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
    }
    .dot {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      color: #fff;
      font-size: 10px;
    }
    .c-indigo .dot { background: var(--indigo); }
    .c-rose .dot { background: #d6407b; }
    .c-gold .dot { background: #bf8a1e; }
    @media (max-width: 720px) {
      .panel { padding: 32px 20px; }
      .person { min-height: 44px; }
    }
  `,
})
export class NameEntryPage {
  private readonly people = inject(PersonApiService);
  private readonly session = inject(PersonSessionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  /** Shortcuts shown in the mockup; any name can be typed instead. */
  protected readonly examples = [
    { name: 'Sheba', color: 'c-indigo' },
    { name: 'Rahul', color: 'c-rose' },
    { name: 'John', color: 'c-gold' },
  ];
  protected readonly name = new FormControl('', { nonNullable: true, validators: Validators.required });
  protected readonly showRequired = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  protected useName(name: string): void {
    this.name.setValue(name);
    this.enter();
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.enter();
  }

  private enter(): void {
    const value = this.name.value.trim();
    this.showRequired.set(!value);
    if (!value || this.saving()) {
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    this.people.identify(value).subscribe({
      next: (person) => {
        this.session.set(person.name);
        void this.router.navigateByUrl(this.destination());
      },
      error: (failure: unknown) => {
        this.saving.set(false);
        const apiError = toApiError(failure);
        this.error.set(apiError.fieldErrors['name'] ?? 'The server could not be reached. Please try again.');
      },
    });
  }

  private destination(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    // Only paths inside this application.
    return returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : '/calendar';
  }
}
