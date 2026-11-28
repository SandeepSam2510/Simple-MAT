export type TaskStatus = 'TO_DO' | 'IN_PROGRESS' | 'COMPLETED';

export const TASK_STATUSES: readonly TaskStatus[] = ['TO_DO', 'IN_PROGRESS', 'COMPLETED'];

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TO_DO: 'To Do',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
};

export interface Person {
  id: number;
  name: string;
}

export interface CreateMeetingRequest {
  title: string;
  /** YYYY-MM-DD */
  date: string;
  attendees: string[];
}

export interface MeetingSummary {
  id: number;
  title: string;
  date: string;
  createdBy: string;
  taskCount: number;
}

export interface Task {
  id: number;
  meetingId: number;
  title: string;
  assigneeName: string;
  status: TaskStatus;
  canChangeStatus: boolean;
}

export interface MyTask extends Task {
  meetingTitle: string;
  meetingDate: string;
}

export interface MeetingDetail {
  id: number;
  title: string;
  date: string;
  createdBy: string;
  attendees: Person[];
  tasks: Task[];
  canManageTasks: boolean;
}

export interface TaskWriteRequest {
  title: string;
  assigneeName: string;
}

export type ErrorCode =
  | 'VALIDATION_FAILED'
  | 'PERSON_NAME_MISSING'
  | 'NOT_MEETING_CREATOR'
  | 'NOT_TASK_ASSIGNEE'
  | 'MEETING_NOT_FOUND'
  | 'TASK_NOT_FOUND'
  | 'ASSIGNEE_NOT_ATTENDEE'
  | 'INTERNAL_ERROR';

export interface Problem {
  title: string;
  status: number;
  code: ErrorCode;
  errors?: { field: string; message: string }[];
}
