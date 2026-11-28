import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { PersonSessionService } from '../session/person-session.service';
import { toApiError } from './api-error';

/** Sends the current person with every API call. */
export const personNameInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api/')) {
    return next(request);
  }
  const session = inject(PersonSessionService);
  const router = inject(Router);
  const name = session.name();
  const outgoing = name
    ? request.clone({ setHeaders: { 'X-Person-Name': encodeURIComponent(name) } })
    : request;

  return next(outgoing).pipe(
    catchError((error: unknown) => {
      if (toApiError(error).code === 'PERSON_NAME_MISSING') {
        session.clear();
        void router.navigateByUrl('/welcome');
      }
      return throwError(() => error);
    }),
  );
};
