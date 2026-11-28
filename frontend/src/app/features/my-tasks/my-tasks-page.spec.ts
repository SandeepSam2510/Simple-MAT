import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { MyTask, TaskStatus } from '../../core/models/api.models';
import { ToastService } from '../../shared/toast/toast.service';
import { KanbanColumn } from './kanban-column';
import { MyTasksPage } from './my-tasks-page';

describe('MyTasksPage', () => {
  let backend: HttpTestingController;
  let fixture: ComponentFixture<MyTasksPage>;
  let root: HTMLElement;

  const task = (id: number, status: TaskStatus): MyTask => ({
    id, status, meetingId: 4, title: `Task ${id}`, assigneeName: 'Rahul', canChangeStatus: true,
    meetingTitle: 'Project Discussion', meetingDate: '2026-09-10',
  });

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    backend = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MyTasksPage);
    backend.expectOne('/api/v1/me/tasks').flush([task(1, 'TO_DO'), task(2, 'COMPLETED')]);
    await fixture.whenStable();
    root = fixture.nativeElement as HTMLElement;
  });

  const titlesIn = (status: TaskStatus) =>
    Array.from(root.querySelectorAll(`app-kanban-column[data-status="${status}"] app-task-card`)).map((card) =>
      card.getAttribute('data-task'),
    );

  async function choose(title: string, status: TaskStatus): Promise<void> {
    const select = root.querySelector(`app-task-card[data-task="${title}"] select`) as HTMLSelectElement;
    select.value = status;
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  }

  it('groups tasks by status', () => {
    expect(titlesIn('TO_DO')).toEqual(['Task 1']);
    expect(titlesIn('IN_PROGRESS')).toEqual([]);
    expect(titlesIn('COMPLETED')).toEqual(['Task 2']);
  });

  it('saves a status chosen directly', async () => {
    await choose('Task 1', 'IN_PROGRESS');
    const request = backend.expectOne('/api/v1/tasks/1/status');
    expect(request.request.body).toEqual({ status: 'IN_PROGRESS' });
    request.flush(task(1, 'IN_PROGRESS'));
    expect(titlesIn('IN_PROGRESS')).toEqual(['Task 1']);
  });

  it('saves a drop into another column and ignores one within the same column', async () => {
    const columns = fixture.debugElement.queryAll(By.directive(KanbanColumn)).map((d) => d.componentInstance as KanbanColumn);
    const completed = columns[2];
    const drop = (previousContainer: unknown, container: unknown) =>
      (completed as unknown as { onDrop(e: unknown): void }).onDrop({ previousContainer, container, item: { data: task(1, 'TO_DO') } });

    drop('same', 'same');
    backend.expectNone('/api/v1/tasks/1/status');

    drop('todo', 'completed');
    await fixture.whenStable();
    backend.expectOne('/api/v1/tasks/1/status').flush(task(1, 'COMPLETED'));
    expect(titlesIn('COMPLETED')).toEqual(['Task 1', 'Task 2']);
  });

  it('moves the card back and says so when saving fails', async () => {
    await choose('Task 1', 'COMPLETED');
    backend.expectOne('/api/v1/tasks/1/status').flush(null, { status: 0, statusText: 'Offline' });
    await fixture.whenStable();

    expect(titlesIn('TO_DO')).toEqual(['Task 1']);
    expect(TestBed.inject(ToastService).messages()[0].text).toContain('not saved');
    backend.expectNone('/api/v1/me/tasks');
  });

  it('offers to try again when the server could not be reached', async () => {
    await choose('Task 1', 'COMPLETED');
    backend.expectOne('/api/v1/tasks/1/status').flush(null, { status: 0, statusText: 'Offline' });
    await fixture.whenStable();

    TestBed.inject(ToastService).messages()[0].retry!();
    await fixture.whenStable();
    backend.expectOne('/api/v1/tasks/1/status').flush(task(1, 'COMPLETED'));
    expect(titlesIn('COMPLETED')).toEqual(['Task 1', 'Task 2']);
  });

  it('reloads the board when the task no longer exists', async () => {
    await choose('Task 1', 'COMPLETED');
    backend.expectOne('/api/v1/tasks/1/status').flush({ code: 'TASK_NOT_FOUND' }, { status: 404, statusText: 'Gone' });
    backend.expectOne('/api/v1/me/tasks').flush([task(2, 'COMPLETED')]);
    await fixture.whenStable();
    expect(titlesIn('TO_DO')).toEqual([]);
  });
});
