import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MeetingSummary } from '../../core/models/api.models';
import { MonthGrid } from './month-grid';
import { buildMonth } from './month.util';

describe('MonthGrid', () => {
  const meeting = (id: number): MeetingSummary => ({
    id, title: `Meeting ${id}`, date: '2026-09-10', createdBy: 'Sheba', taskCount: 0,
  });
  let fixture: ComponentFixture<MonthGrid>;
  let events: string[];

  function render(compact: boolean, count: number): HTMLElement {
    fixture = TestBed.createComponent(MonthGrid);
    fixture.componentRef.setInput('weeks', buildMonth({ year: 2026, month: 9 }));
    fixture.componentRef.setInput('meetings', new Map([['2026-09-10', Array.from({ length: count }, (_, i) => meeting(i + 1))]]));
    fixture.componentRef.setInput('today', '2026-09-01');
    fixture.componentRef.setInput('compact', compact);
    events = [];
    fixture.componentInstance.dateSelected.subscribe((d) => events.push(`date ${d}`));
    fixture.componentInstance.meetingSelected.subscribe((id) => events.push(`meeting ${id}`));
    fixture.componentInstance.moreSelected.subscribe((d) => events.push(`day ${d}`));
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  const click = (root: HTMLElement, selector: string) => (root.querySelector(selector) as HTMLElement).click();

  it('shows two titles and the rest behind "more" on wide screens', () => {
    const root = render(false, 4);
    expect(root.querySelectorAll('.pill')).toHaveLength(2);
    click(root, '.pill');
    click(root, '.more');
    click(root, '[data-date="2026-09-10"] .hit');
    expect(events).toEqual(['meeting 1', 'day 2026-09-10', 'date 2026-09-10']);
  });

  it('shows dots on narrow screens and lists a day that has meetings', () => {
    const root = render(true, 1);
    expect(root.querySelector('.pill')).toBeNull();
    expect(root.querySelectorAll('.dot')).toHaveLength(1);
    click(root, '[data-date="2026-09-10"] .hit');
    click(root, '[data-date="2026-09-11"] .hit');
    expect(events).toEqual(['day 2026-09-10', 'date 2026-09-11']);
  });
});
