import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MeetingApiService } from './meeting-api.service';
import { PersonApiService } from './person-api.service';
import { TaskApiService } from './task-api.service';

describe('API services', () => {
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  function expectCall(method: string, url: string, body: unknown = null): void {
    const request = backend.expectOne((r) => r.urlWithParams === url).request;
    expect(request.method).toBe(method);
    expect(request.body).toEqual(body);
  }

  it('identifies a person', () => {
    TestBed.inject(PersonApiService).identify('Sheba').subscribe();
    expectCall('POST', '/api/v1/people', { name: 'Sheba' });
  });

  it('reads and creates meetings', () => {
    const api = TestBed.inject(MeetingApiService);
    api.listRange('2026-09-01', '2026-09-30').subscribe();
    expectCall('GET', '/api/v1/meetings?from=2026-09-01&to=2026-09-30');
    api.listAll().subscribe();
    expectCall('GET', '/api/v1/meetings');
    api.get(4).subscribe();
    expectCall('GET', '/api/v1/meetings/4');
    const meeting = { title: 'T', date: '2026-09-10', attendees: ['Sheba'] };
    api.create(meeting).subscribe();
    expectCall('POST', '/api/v1/meetings', meeting);
  });

  it('writes and reads tasks', () => {
    const api = TestBed.inject(TaskApiService);
    const task = { title: 'T', assigneeName: 'Rahul' };
    api.add(4, task).subscribe();
    expectCall('POST', '/api/v1/meetings/4/tasks', task);
    api.update(4, 9, task).subscribe();
    expectCall('PUT', '/api/v1/meetings/4/tasks/9', task);
    api.remove(4, 9).subscribe();
    expectCall('DELETE', '/api/v1/meetings/4/tasks/9');
    api.changeStatus(9, 'COMPLETED').subscribe();
    expectCall('PATCH', '/api/v1/tasks/9/status', { status: 'COMPLETED' });
    api.myTasks().subscribe();
    expectCall('GET', '/api/v1/me/tasks');
  });
});
