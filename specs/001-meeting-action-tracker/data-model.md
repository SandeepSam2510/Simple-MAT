# Data Model: Meeting Action Tracker

Database: MySQL 8.0, schema `mat`, InnoDB, `utf8mb4`.

## Relationships

```text
person 1 ──< meeting               (created_by_id)
person 1 ──< meeting_attendee >── 1 meeting
meeting 1 ──< task
meeting_attendee 1 ──< task        (meeting_id, assignee_id)
```

## person

| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK, auto increment |
| name | VARCHAR(60) | NOT NULL; display form as first entered |
| name_key | VARCHAR(60), collation `utf8mb4_0900_bin` | NOT NULL, UNIQUE; normalized |
| created_at | TIMESTAMP(6) | NOT NULL |

`name_key` = Unicode NFC, trim, lower-case with the root locale.

## meeting

| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK, auto increment |
| title | VARCHAR(150) | NOT NULL |
| meeting_date | DATE | NOT NULL, indexed |
| created_by_id | BIGINT | NOT NULL, FK → person.id |
| created_at | TIMESTAMP(6) | NOT NULL |

## meeting_attendee

| Column | Type | Constraints |
|--------|------|-------------|
| meeting_id | BIGINT | PK part, FK → meeting.id, cascade on delete |
| person_id | BIGINT | PK part, FK → person.id, indexed |
| position | INT | NOT NULL; order the names were added |

The primary key prevents the same person appearing twice on a meeting.

## task

| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PK, auto increment |
| meeting_id | BIGINT | NOT NULL, FK → meeting.id, indexed |
| assignee_id | BIGINT | NOT NULL, indexed |
| title | VARCHAR(200) | NOT NULL |
| status | VARCHAR(20) | NOT NULL, CHECK in (`TO_DO`, `IN_PROGRESS`, `COMPLETED`) |
| created_at | TIMESTAMP(6) | NOT NULL |
| updated_at | TIMESTAMP(6) | NOT NULL |

Composite FK `(meeting_id, assignee_id)` → `meeting_attendee (meeting_id, person_id)`.

IDs are numbers. The BRD's `M001` and `T001` are treated as illustrations.

## Entity mapping

| Entity | Notes |
|--------|-------|
| `Person` | No inverse collections |
| `Meeting` | `createdBy` (lazy); `attendees` one-to-many `MeetingAttendee`, cascade all |
| `MeetingAttendee` | Embedded id (meetingId, personId), `position` |
| `Task` | `meeting`, `assignee` (lazy); `status` stored as enum string |

## Input rules

| Field | Rule |
|-------|------|
| Person or attendee name | 1 to 60 characters after trimming; no control characters |
| Meeting title | 1 to 150 characters after trimming |
| Meeting date | Required, `YYYY-MM-DD`, years 1900 to 2100 |
| Attendees | 0 to 50 names sent; duplicates collapsed; if none, the creator is added |
| Task title | 1 to 200 characters after trimming |
| Assignee | Required |
| Status | One of the three values |

## Status transitions

`TO_DO`, `IN_PROGRESS`, and `COMPLETED` may each change to either of the others. New tasks are
`TO_DO`. Setting the current status again succeeds with no change.

## Business rules

| ID | Rule | Spec | Service | Database |
|----|------|------|---------|----------|
| BR-01 | A current person name is required | FR-001 | Argument resolver | |
| BR-02 | A meeting needs a title and date | FR-010 | Validation | NOT NULL |
| BR-03 | The creator is the current person, never taken from the body | FR-012 | `MeetingService` | FK |
| BR-04 | An attendee appears once per meeting | Edge case | `MeetingService` | PK |
| BR-05 | A task belongs to exactly one meeting and cannot move | FR-016 | `TaskService` | NOT NULL FK |
| BR-06 | A task has exactly one assignee, who attends the meeting | FR-016, FR-017 | `TaskService` | Composite FK |
| BR-07 | Only the creator adds, edits, or deletes tasks | FR-015 | `TaskService` | |
| BR-08 | A new task is To Do; the request cannot set status | FR-018 | `TaskService` | |
| BR-09 | Status is one of three values | FR-019 | Enum | CHECK |
| BR-10 | Only the assignee changes status | FR-020 | `TaskService` | |

Name comparisons in BR-07 and BR-10 use `name_key`.
