import { Dialog } from '@angular/cdk/dialog';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { MeetingDetail } from '../../core/models/api.models';
import { MeetingDetailsPage } from './meeting-details-page';

describe('MeetingDetailsPage', () => {
  let backend: HttpTestingController;
  let fixture: ComponentFixture<MeetingDetailsPage>;
  let confirmed: boolean;

  const meeting = (canManage: boolean): MeetingDetail => ({
    id: 4,
    title: 'Project Discussion',
    date: '2026-09-10',
    createdBy: 'Sheba',
    attendees: [{ id: 1, name: 'Sheba' }, { id: 2, name: 'Rahul' }],
    tasks: [{ id: 9, meetingId: 4, title: 'Prepare', assigneeName: 'Rahul', status: 'TO_DO', canChangeStatus: !canManage }],
    canManageTasks: canManage,
  });

  beforeEach(() => {
    confirmed = false;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ id: '4' })) } },
        { provide: Dialog, useValue: { open: () => ({ closed: of(confirmed) }) } },
      ],
    });
    backend = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MeetingDetailsPage);
  });

  async function load(canManage: boolean): Promise<HTMLElement> {
    backend.expectOne('/api/v1/meetings/4').flush(meeting(canManage));
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const button = (root: HTMLElement, text: string) =>
    Array.from(root.querySelectorAll('button')).find((b) => b.textContent?.trim() === text);

  it('offers task management only to the creator', async () => {
    const root = await load(true);
    expect(button(root, '+ Add Task')).toBeTruthy();
    expect(button(root, 'Edit')).toBeTruthy();
    expect(button(root, 'Delete')).toBeTruthy();
    // The creator is not the assignee, so the status is read-only.
    expect(root.querySelector('app-task-row select')).toBeNull();
  });

  it('is read-only for others, apart from the status of their own tasks', async () => {
    const root = await load(false);
    expect(button(root, '+ Add Task')).toBeUndefined();
    expect(button(root, 'Edit')).toBeUndefined();
    expect(button(root, 'Delete')).toBeUndefined();
    expect(root.querySelector('app-task-row select')).toBeTruthy();
  });

  it('deletes only after confirmation', async () => {
    const root = await load(true);
    button(root, 'Delete')!.click();
    backend.expectNone('/api/v1/meetings/4/tasks/9');

    confirmed = true;
    button(root, 'Delete')!.click();
    expect(backend.expectOne('/api/v1/meetings/4/tasks/9').request.method).toBe('DELETE');
  });

  it('puts the old status back when saving fails', async () => {
    const root = await load(false);
    const select = root.querySelector('app-task-row select') as HTMLSelectElement;
    select.value = 'COMPLETED';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    backend.expectOne('/api/v1/tasks/9/status').flush(null, { status: 500, statusText: 'Error' });
    await fixture.whenStable();
    expect((root.querySelector('app-task-row select') as HTMLSelectElement).value).toBe('TO_DO');
  });
});
