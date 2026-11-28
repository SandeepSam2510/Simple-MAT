import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject } from '@angular/core';

export interface ConfirmData {
  title: string;
  message: string;
  confirmLabel: string;
}

@Component({
  selector: 'app-confirm-dialog',
  template: `
    <h2>{{ data.title }}</h2>
    <p class="break">{{ data.message }}</p>
    <div class="dialog-actions">
      <button type="button" class="btn btn-ghost" (click)="ref.close(false)">Cancel</button>
      <button type="button" class="btn btn-danger" (click)="ref.close(true)">{{ data.confirmLabel }}</button>
    </div>
  `,
})
export class ConfirmDialog {
  protected readonly data = inject<ConfirmData>(DIALOG_DATA);
  protected readonly ref = inject<DialogRef<boolean>>(DialogRef);
}
