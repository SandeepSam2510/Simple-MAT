import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  text: string;
  kind: 'success' | 'error';
  retry?: () => void;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly list = signal<ToastMessage[]>([]);
  readonly messages = this.list.asReadonly();

  success(text: string): void {
    this.show(text, 'success');
  }

  /** Pass retry when repeating the action could succeed. */
  error(text: string, retry?: () => void): void {
    this.show(text, 'error', retry);
  }

  dismiss(id: number): void {
    this.list.update((all) => all.filter((message) => message.id !== id));
  }

  private show(text: string, kind: ToastMessage['kind'], retry?: () => void): void {
    const id = this.nextId++;
    this.list.update((all) => [...all, { id, text, kind, retry }]);
    // Leave more time when there is something to press.
    setTimeout(() => this.dismiss(id), retry ? 15000 : kind === 'error' ? 6000 : 3000);
  }
}
