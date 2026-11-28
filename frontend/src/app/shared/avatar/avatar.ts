import { Component, computed, input } from '@angular/core';
import { avatarColor } from './avatar-color';

@Component({
  selector: 'app-avatar',
  template: '{{ initial() }}',
  host: { '[class]': 'color()', '[attr.title]': 'name()', 'aria-hidden': 'true' },
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      font-size: 13px;
      font-weight: 700;
    }
  `,
})
export class Avatar {
  readonly name = input.required<string>();
  protected readonly color = computed(() => avatarColor(this.name()));
  protected readonly initial = computed(() => (Array.from(this.name())[0] ?? '?').toUpperCase());
}
