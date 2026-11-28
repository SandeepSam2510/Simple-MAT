import { HttpErrorResponse } from '@angular/common/http';
import { toApiError } from './api-error';

const failure = (status: number, error: unknown = null) => new HttpErrorResponse({ status, error });

describe('toApiError', () => {
  it.each([
    [400, 'VALIDATION_FAILED', 'validation'],
    [400, 'PERSON_NAME_MISSING', 'validation'],
    [403, 'NOT_MEETING_CREATOR', 'forbidden'],
    [403, 'NOT_TASK_ASSIGNEE', 'forbidden'],
    [404, 'MEETING_NOT_FOUND', 'notFound'],
    [404, 'TASK_NOT_FOUND', 'notFound'],
    [422, 'ASSIGNEE_NOT_ATTENDEE', 'validation'],
    [500, 'INTERNAL_ERROR', 'unavailable'],
  ])('maps %i %s', (status, code, kind) => {
    const result = toApiError(failure(status, { code }));
    expect(result.kind).toBe(kind);
    expect(result.code).toBe(code);
    expect(result.message).toBeTruthy();
  });

  it('collects field errors', () => {
    const result = toApiError(
      failure(400, { code: 'VALIDATION_FAILED', errors: [{ field: 'title', message: 'A title is required' }] }),
    );
    expect(result.fieldErrors).toEqual({ title: 'A title is required' });
  });

  it('treats an unreachable server as unavailable', () => {
    const result = toApiError(failure(0));
    expect(result.kind).toBe('unavailable');
    expect(result.message).toContain('not saved');
  });
});
