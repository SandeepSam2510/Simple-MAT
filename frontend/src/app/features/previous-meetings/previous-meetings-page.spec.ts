import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PreviousMeetingsPage } from './previous-meetings-page';

describe('PreviousMeetingsPage', () => {
  async function render(meetings: unknown[]): Promise<HTMLElement> {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    const fixture = TestBed.createComponent(PreviousMeetingsPage);
    TestBed.inject(HttpTestingController).expectOne('/api/v1/meetings').flush(meetings);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows title, date, and task count, linking to each meeting', async () => {
    const root = await render([
      { id: 4, title: 'Project Discussion', date: '2026-09-10', createdBy: 'Sheba', taskCount: 1 },
      { id: 2, title: 'Design Review', date: '2026-08-28', createdBy: 'John', taskCount: 2 },
    ]);
    const rows = Array.from(root.querySelectorAll('a'));
    expect(rows[0].textContent).toContain('Project Discussion');
    expect(rows[0].textContent).toContain('10 September 2026');
    expect(rows[0].textContent).toContain('1 task');
    expect(rows[1].textContent).toContain('2 tasks');
    expect(rows[0].getAttribute('href')).toBe('/meetings/4');
  });

  it('shows an empty state', async () => {
    expect((await render([])).textContent).toContain('No meetings yet.');
  });
});
