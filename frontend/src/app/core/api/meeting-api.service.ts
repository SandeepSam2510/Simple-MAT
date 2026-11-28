import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateMeetingRequest, MeetingDetail, MeetingSummary } from '../models/api.models';

const BASE = '/api/v1/meetings';

@Injectable({ providedIn: 'root' })
export class MeetingApiService {
  private readonly http = inject(HttpClient);

  listRange(from: string, to: string): Observable<MeetingSummary[]> {
    return this.http.get<MeetingSummary[]>(BASE, { params: { from, to } });
  }

  /** Every meeting, newest date first. */
  listAll(): Observable<MeetingSummary[]> {
    return this.http.get<MeetingSummary[]>(BASE);
  }

  get(id: number): Observable<MeetingDetail> {
    return this.http.get<MeetingDetail>(`${BASE}/${id}`);
  }

  create(request: CreateMeetingRequest): Observable<MeetingDetail> {
    return this.http.post<MeetingDetail>(BASE, request);
  }
}
