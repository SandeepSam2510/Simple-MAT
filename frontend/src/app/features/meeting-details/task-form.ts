import { Component, OnInit, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Person, Task, TaskWriteRequest } from '../../core/models/api.models';

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (submit)="submit($event)" novalidate>
      <div class="field grow">
        <label [for]="id + '-title'">Task title</label>
        <input [id]="id + '-title'" type="text" maxlength="200" placeholder="e.g. Prepare presentation" formControlName="title" />
        @if (missingTitle || errors()['title']) {
          <p class="field-error">{{ errors()['title'] || 'A title is required.' }}</p>
        }
      </div>
      <div class="field">
        <label [for]="id + '-assignee'">Assign to</label>
        <select [id]="id + '-assignee'" formControlName="assigneeName">
          @for (person of attendees(); track person.id) {
            <option [value]="person.name">{{ person.name }}</option>
          }
        </select>
        @if (errors()['assigneeName']) {
          <p class="field-error">{{ errors()['assigneeName'] }}</p>
        }
      </div>
      <div class="actions">
        <button type="button" class="btn btn-ghost btn-sm" (click)="cancelled.emit()">Cancel</button>
        <button type="submit" class="btn btn-primary btn-sm" [disabled]="saving()">
          {{ task() ? 'Save' : 'Add Task' }}
        </button>
      </div>
    </form>
  `,
  styles: `
    form {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 10px;
      padding: 18px 22px;
      background: var(--surface-soft);
      border-bottom: 1px solid var(--border);
    }
    .field { min-width: 160px; margin: 0; }
    .grow { flex: 1; }
    .actions { display: flex; gap: 8px; padding-top: 24px; }
    @media (max-width: 720px) {
      form { flex-direction: column; align-items: stretch; padding: 14px; }
      .actions { justify-content: flex-end; padding-top: 0; }
    }
  `,
})
export class TaskForm implements OnInit {
  private static sequence = 0;

  readonly attendees = input.required<Person[]>();
  /** The task being edited, or null when adding. */
  readonly task = input<Task | null>(null);
  readonly errors = input<Record<string, string>>({});
  readonly saving = input(false);
  readonly saved = output<TaskWriteRequest>();
  readonly cancelled = output<void>();

  protected readonly id = `task-form-${TaskForm.sequence++}`;
  protected missingTitle = false;
  protected readonly form = new FormGroup({
    title: new FormControl('', { nonNullable: true }),
    assigneeName: new FormControl('', { nonNullable: true }),
  });

  ngOnInit(): void {
    const task = this.task();
    this.form.setValue({
      title: task?.title ?? '',
      assigneeName: task?.assigneeName ?? this.attendees()[0]?.name ?? '',
    });
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const title = this.form.controls.title.value.trim();
    const assigneeName = this.form.controls.assigneeName.value;
    this.missingTitle = !title;
    if (title && assigneeName && !this.saving()) {
      this.saved.emit({ title, assigneeName });
    }
  }
}
