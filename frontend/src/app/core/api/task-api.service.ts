import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { MyTask, Task, TaskStatus, TaskWriteRequest } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class TaskApiService {
  private readonly http = inject(HttpClient);

  add(meetingId: number, request: TaskWriteRequest): Observable<Task> {
    return this.http.post<Task>(`/api/v1/meetings/${meetingId}/tasks`, request);
  }

  update(meetingId: number, taskId: number, request: TaskWriteRequest): Observable<Task> {
    return this.http.put<Task>(`/api/v1/meetings/${meetingId}/tasks/${taskId}`, request);
  }

  remove(meetingId: number, taskId: number): Observable<void> {
    return this.http.delete<void>(`/api/v1/meetings/${meetingId}/tasks/${taskId}`);
  }

  changeStatus(taskId: number, status: TaskStatus): Observable<Task> {
    return this.http.patch<Task>(`/api/v1/tasks/${taskId}/status`, { status });
  }

  myTasks(): Observable<MyTask[]> {
    return this.http.get<MyTask[]>('/api/v1/me/tasks');
  }
}
