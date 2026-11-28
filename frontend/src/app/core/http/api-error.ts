import { HttpErrorResponse } from '@angular/common/http';
import { ErrorCode, Problem } from '../models/api.models';

export type ApiErrorKind = 'validation' | 'forbidden' | 'notFound' | 'unavailable';

export interface ApiError {
  kind: ApiErrorKind;
  code: ErrorCode | null;
  message: string;
  fieldErrors: Record<string, string>;
}

const MESSAGES: Record<ErrorCode, string> = {
  VALIDATION_FAILED: 'Please check the highlighted fields.',
  PERSON_NAME_MISSING: 'Please enter your name again.',
  NOT_MEETING_CREATOR: 'Only the meeting creator can manage tasks.',
  NOT_TASK_ASSIGNEE: 'Only the assigned person can change this status.',
  MEETING_NOT_FOUND: 'This meeting no longer exists.',
  TASK_NOT_FOUND: 'This task no longer exists.',
  ASSIGNEE_NOT_ATTENDEE: 'The assignee must be an attendee of this meeting.',
  INTERNAL_ERROR: 'Something went wrong on the server. Your change was not saved.',
};

const UNAVAILABLE = 'The server could not be reached. Your change was not saved.';

export function toApiError(error: unknown): ApiError {
  const response = error instanceof HttpErrorResponse ? error : null;
  const problem = (response?.error ?? null) as Partial<Problem> | null;
  const code = problem?.code && problem.code in MESSAGES ? problem.code : null;
  const fieldErrors: Record<string, string> = {};
  for (const item of problem?.errors ?? []) {
    fieldErrors[item.field] = item.message;
  }
  if (code === 'ASSIGNEE_NOT_ATTENDEE') {
    fieldErrors['assigneeName'] = MESSAGES[code];
  }
  return {
    kind: kindOf(response?.status ?? 0),
    code,
    message: code ? MESSAGES[code] : UNAVAILABLE,
    fieldErrors,
  };
}

function kindOf(status: number): ApiErrorKind {
  switch (status) {
    case 400:
    case 422:
      return 'validation';
    case 403:
      return 'forbidden';
    case 404:
      return 'notFound';
    default:
      return 'unavailable';
  }
}
