import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'mat.personName';

/**
 * The current person's name. Kept in sessionStorage so a reload does not ask again.
 * This is the only thing the browser stores; all shared data lives on the server.
 */
@Injectable({ providedIn: 'root' })
export class PersonSessionService {
  private readonly current = signal<string | null>(read());
  readonly name = this.current.asReadonly();

  set(name: string): void {
    this.current.set(name);
    write(name);
  }

  clear(): void {
    this.current.set(null);
    write(null);
  }
}

function read(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function write(name: string | null): void {
  try {
    if (name === null) {
      sessionStorage.removeItem(STORAGE_KEY);
    } else {
      sessionStorage.setItem(STORAGE_KEY, name);
    }
  } catch {
    // Storage can be blocked; the name then lasts until the page is reloaded.
  }
}
