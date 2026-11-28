import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Person } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class PersonApiService {
  private readonly http = inject(HttpClient);

  identify(name: string): Observable<Person> {
    return this.http.post<Person>('/api/v1/people', { name });
  }
}
