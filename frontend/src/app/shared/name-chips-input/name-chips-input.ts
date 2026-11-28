import { Component, input, model, signal } from '@angular/core';

@Component({
  selector: 'app-name-chips-input',
  template: `
    <ul class="chips">
      @for (name of names(); track name) {
        <li class="chip">
          <span class="break">{{ name }}</span>
          <button type="button" [attr.aria-label]="'Remove ' + name" (click)="remove(name)">&times;</button>
        </li>
      }
    </ul>
    <div class="add-row">
      <div class="field">
        <input
          type="text"
          maxlength="60"
          placeholder="Add a name"
          [id]="inputId()"
          [value]="draft()"
          (input)="onInput($event)"
          (keydown.enter)="onEnter($event)"
        />
      </div>
      <button type="button" class="btn btn-ghost btn-sm" (click)="commit()">Add</button>
    </div>
  `,
  styles: `
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      list-style: none;
      margin: 0 0 10px;
      padding: 0;
    }
    .chip {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 3px 6px 3px 12px;
      border-radius: 20px;
      background: var(--brand-tint);
      color: var(--brand-dark);
      font-size: 13px;
      font-weight: 700;
    }
    .chip button {
      border: none;
      background: none;
      color: inherit;
      cursor: pointer;
      min-width: 28px;
      min-height: 28px;
      font-size: 16px;
    }
    .add-row { display: flex; gap: 8px; align-items: center; }
    .add-row .field { width: 160px; margin: 0; }
    .add-row .field input { padding: 8px 10px; font-size: 13px; }
    @media (max-width: 720px) {
      .add-row .field { flex: 1; }
      .add-row .field input { font-size: 16px; }
    }
  `,
})
export class NameChipsInput {
  readonly names = model.required<string[]>();
  readonly inputId = input('attendee-input');
  protected readonly draft = signal('');

  protected onInput(event: Event): void {
    this.draft.set((event.target as HTMLInputElement).value);
  }

  protected onEnter(event: Event): void {
    event.preventDefault();
    this.commit();
  }

  /** Adds the typed name, ignoring blanks and case-insensitive duplicates. */
  commit(): void {
    const name = this.draft().trim();
    this.draft.set('');
    if (name && !this.names().some((existing) => existing.toLowerCase() === name.toLowerCase())) {
      this.names.update((all) => [...all, name]);
    }
  }

  protected remove(name: string): void {
    this.names.update((all) => all.filter((existing) => existing !== name));
  }
}
