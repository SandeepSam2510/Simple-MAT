# Implementation Plan: Meeting Action Tracker (MVP)

**Branch**: `001-meeting-action-tracker` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-meeting-action-tracker/spec.md`

**Companion documents**: [research.md](research.md), [data-model.md](data-model.md),
[contracts/openapi.yaml](contracts/openapi.yaml), [quickstart.md](quickstart.md)

## Summary

A shared meeting and task tracker with no login. An Angular single-page application talks to a
Spring Boot REST API backed by a local MySQL database. The browser holds only the current
person's name. The backend owns all data and enforces every rule, including that only a
meeting's creator manages its tasks and only a task's assignee changes its status.

## Technical Context

**Language/Version**: Java 21; TypeScript 6.0

**Primary Dependencies**: Spring Boot 4.1.3 (Web MVC, Data JPA, Validation, Flyway); Angular
22.3 (standalone components, signals, Router, HttpClient, Reactive Forms); Angular CDK 22.3
(drag-and-drop, dialog)

**Storage**: MySQL 8.0 on the local machine; schema managed by Flyway

**Testing**: JUnit 5, Mockito, MockMvc (backend); Vitest (frontend); Playwright (end to end)

**Target Platform**: Windows development machine; current desktop and mobile browsers

**Project Type**: Web application (separate frontend and backend)

**Performance Goals**: Views show content within 2 seconds; saved changes visible within 5
seconds of opening or refreshing a view

**Constraints**: No authentication or roles; no browser storage for shared data; usable at 360
px width; no live push

**Scale/Scope**: 20 concurrent users, 1,000 meetings; 5 screens plus 2 dialogs

## Constitution Check

*GATE: evaluated before Phase 0 and again after Phase 1. Constitution v1.0.1.*

| Principle | Design response | Pre | Post |
|-----------|-----------------|-----|------|
| I. Frontend/backend separation | `frontend/` and `backend/`; REST only; permission flags are computed by the API | Pass | Pass |
| II. Components and services | Only `*ApiService` classes use `HttpClient` | Pass | Pass |
| III. Layered backend | Controller → Service → Repository; entities never leave services | Pass | Pass |
| IV. Central data | MySQL is the only store; `sessionStorage` holds the name only | Pass | Pass |
| V. Backend-enforced rules | Rules in services, backed by database constraints | Pass | Pass |
| VI. Name-based identification | Name header, no credentials, roles, or server session; ownership rules fall under V | Pass | Pass |
| VII. REST and DTOs | Resource URLs, Java record DTOs, versioned base path | Pass | Pass |
| VIII. Responsive | Breakpoint at 720 px, bottom navigation | Pass | Pass |
| IX. Modular code | Packages and folders by feature | Pass | Pass |
| X. Rule compatibility | Rules listed once, with IDs, in data-model.md | Pass | Pass |
| XI. Testing | Unit tests per rule, integration tests per endpoint, one end-to-end flow | Pass | Pass |

All gates pass.

## System Architecture

```text
Browser (desktop or phone)
  Angular SPA
    components -> *ApiService -> HttpClient + interceptors
                                      |
                  JSON over HTTP, header X-Person-Name
                                      |
Spring Boot  (:8080, /api/v1)
    Controller -> Service (rules, transactions) -> Repository (JPA)
                                      |
MySQL 8 (localhost:3306, schema mat)
```

In development the Angular dev server (`:4200`) proxies `/api` to `:8080`, so no CORS setup is
needed and a phone on the same network only needs port 4200.

## Frontend Design

### Application structure

```text
frontend/
├── proxy.conf.json
├── e2e/                          # Playwright
└── src/
    ├── styles/                   # tokens.scss (mockup colors), base.scss
    └── app/
        ├── app.config.ts         # router, HttpClient, interceptors
        ├── app.routes.ts
        ├── layout/               # app-shell, top-bar, nav (top or bottom)
        ├── core/
        │   ├── session/          # person-session.service, name.guard
        │   ├── http/             # person-name.interceptor, api-error mapping
        │   ├── api/              # person-api, meeting-api, task-api services
        │   └── models/           # TypeScript mirrors of the DTOs
        ├── shared/               # reusable presentational pieces
        └── features/
            ├── name-entry/
            ├── calendar/
            ├── meeting-details/
            ├── my-tasks/
            └── previous-meetings/
```

All components are standalone, use signals for local state, and are lazy-loaded by route.
There is no global state library: each page loads its data when entered.

### Components

| Component | Responsibility |
|-----------|----------------|
| `NameEntryPage` | Name form; calls person API; stores name; navigates on |
| `AppShell`, `TopBar`, `NavBar` | Frame, current person and avatar, "Switch", three links |
| `CalendarPage` | Month state, loading, month navigation, new-meeting action |
| `MonthGrid` | Presentational 7-column grid; emits date and meeting selection |
| `DaySheet` | Meetings of one date (narrow screens and "+N more") |
| `CreateMeetingDialog` | Title, date, attendee chips; submits |
| `MeetingDetailsPage` | Header, attendees, task list, add/edit/delete orchestration |
| `TaskList`, `TaskRow` | Task display; status control if `canChangeStatus` |
| `TaskForm` | Title and assignee select (attendees only); add and edit |
| `MyTasksPage`, `KanbanColumn`, `TaskCard` | Board, drag-and-drop, status select |
| `PreviousMeetingsPage` | List with title, date, task count |
| shared: `Avatar`, `StatusSelect`, `NameChipsInput`, `ConfirmDialog`, `EmptyState`, `ErrorBanner`, `Toast` | Reuse |

### Services

| Service | Methods |
|---------|---------|
| `PersonSessionService` | `name` (signal), `set(name)`, `clear()` |
| `PersonApiService` | `identify(name)` |
| `MeetingApiService` | `listRange(from, to)`, `listAll()`, `get(id)`, `create(req)` |
| `TaskApiService` | `add(meetingId, req)`, `update(meetingId, taskId, req)`, `remove(meetingId, taskId)`, `changeStatus(taskId, status)`, `myTasks()` |
| `ToastService` | Success and failure messages |

### Routing

| Path | Page | Guard |
|------|------|-------|
| `/welcome` | Name entry | none |
| `/calendar?month=YYYY-MM` | Calendar (current month if absent) | name required |
| `/meetings/:id` | Meeting details | name required |
| `/my-tasks` | Kanban | name required |
| `/previous` | Previous meetings | name required |
| `''`, `**` | Redirect to `/calendar` | |

The guard sends a nameless visitor to `/welcome?returnUrl=…` and returns them afterwards. The
month lives in the URL, so reload and the back button keep it.

### Current person (session state)

- `PersonSessionService` keeps the name in a signal mirrored to `sessionStorage`
  (key `mat.personName`). It survives reload, ends with the tab, and lets two tabs act as two
  people during testing.
- `identify` returns the stored display form of the name (for example, typing "rahul" yields
  "Rahul"), and that form is what the app keeps.
- "Switch" clears the value and returns to `/welcome`. Page data is discarded with the pages.

### API integration

- `personNameInterceptor` adds `X-Person-Name: encodeURIComponent(name)` to `/api` calls.
- Errors arrive as problem details (see the contract). One mapper turns them into field
  errors (400, 422), a message plus reload (403, 404), or a retry banner (0, 5xx).
- A `PERSON_NAME_MISSING` response clears the session and returns to `/welcome`.
- Pages fetch on entry and after their own writes. There is no client cache.

### Calendar

- A custom component, no calendar library.
- A pure function `buildMonth(year, month)` returns whole Sunday-first weeks (4 to 6),
  including greyed leading and trailing days. It is unit-tested for leap years and year ends.
- Dates stay `YYYY-MM-DD` strings end to end. The app never calls `new Date('YYYY-MM-DD')`,
  which shifts the day in some time zones.
- The page requests the visible month with `from` and `to`, groups meetings by date, and
  ignores responses for a month the user has already left.
- Wide screens: up to two meeting pills per cell, then "+N more". Selecting the cell opens the
  create dialog with the date; selecting a pill opens the meeting.
- Narrow screens: cells show dots. An empty date opens the create dialog; a date with
  meetings opens `DaySheet`.

### Meeting screens

- **Create**: reactive form; creator pre-added; Enter adds a chip; duplicates ignored without
  regard to case; a date picker (`<input type="date">`) replaces the mockup's text field. On
  success, navigate to the new meeting.
- **Details**: `canManageTasks` shows or hides add, edit, delete. Assignee choices are the
  meeting's attendees. Delete asks for confirmation. Status control appears per task only
  where `canChangeStatus` is true.

### My Tasks board

- Three `cdkDropList` columns connected to each other; cards are `cdkDrag`.
- Drop into another column: move the card at once, call `changeStatus`, and on failure move it
  back and show a message. Dropping within the same column does nothing; order is not saved.
- Touch dragging starts after a short press so that scrolling still works.
- Every card also has a status select for touch, keyboard, and screen-reader use.
- Selecting the card title opens the meeting.

### Responsive layout and visual style

- Design tokens (colors, radius, shadow) are copied from the mockup.
- One breakpoint at 720 px: bottom navigation, stacked Kanban columns, full-screen dialogs,
  reduced padding. Touch targets are at least 44 px.
- Plain SCSS; no UI component library.

## Backend Design

### Structure

```text
backend/
├── pom.xml
└── src/
    ├── main/java/com/mat/
    │   ├── MatApplication.java
    │   ├── common/
    │   │   ├── web/        # CurrentPerson, argument resolver, exception handler
    │   │   ├── error/      # domain exceptions, error codes
    │   │   └── name/       # NameNormalizer
    │   ├── person/         # Controller, Service, Repository, entity, dto/
    │   ├── meeting/        # Controller, Service, Repository, entities, dto/, mapper
    │   └── task/           # Controller, Service, Repository, entity, dto/, mapper
    ├── main/resources/     # application.yml, db/migration/V1__schema.sql
    └── test/java/com/mat/  # mirrors main
```

### Layers

| Controller | Service | Repository |
|------------|---------|------------|
| `PersonController` | `PersonService`: resolve or create by normalized name | `PersonRepository` |
| `MeetingController` | `MeetingService`: create, list, details, attendees | `MeetingRepository` |
| `MeetingTaskController` (nested task routes) | `TaskService`: add, edit, delete | `TaskRepository` |
| `TaskController` (status), `MyTasksController` | `TaskService`: change status, my tasks | `TaskRepository` |

- Controllers map HTTP, validate DTOs, and pass the current person to services.
- Services hold rules and `@Transactional` boundaries, and return DTOs.
- Repositories only query. `open-in-view` is off; list and detail queries use fetch joins or
  projections to avoid per-row queries.
- Services use other features through their services, not their repositories.
- To avoid a dependency cycle, task reads live in `TaskQueryService` (uses only
  `TaskRepository`; provides task lists, counts, and My Tasks). `MeetingService` calls it, and
  `TaskService` (task writes) calls `MeetingService`.

### DTOs (Java records)

| Request | Response |
|---------|----------|
| `IdentifyPersonRequest` | `PersonResponse` |
| `CreateMeetingRequest` | `MeetingSummaryResponse`, `MeetingDetailResponse`, `AttendeeResponse` |
| `CreateTaskRequest`, `UpdateTaskRequest` | `TaskResponse` |
| `UpdateTaskStatusRequest` | `TaskResponse`, `MyTaskResponse` |

Field shapes are defined in the [contract](contracts/openapi.yaml). Entities
(`Person`, `Meeting`, `MeetingAttendee`, `Task`) are described in
[data-model.md](data-model.md).

### Current person

A `@CurrentPerson` argument resolver reads `X-Person-Name`, decodes it, and normalizes it. A
missing or blank value yields 400 `PERSON_NAME_MISSING`. The header is trusted as typed; it is
an identifier, not proof of identity. All `/api/v1` routes except `POST /people` require it.

### Validation

- Shape rules (required, length, date format, list size) use Bean Validation on request
  records.
- Text is trimmed before checking; names containing control characters are rejected.
- Rules that need stored data (assignee is an attendee, who may act) live in services.

### Exception handling

One `@RestControllerAdvice` produces `application/problem+json` with a stable `code` and,
for field errors, an `errors` list. Stack traces and SQL text are never returned.

| Status | Code | When |
|--------|------|------|
| 400 | `VALIDATION_FAILED` | Bad or missing fields, malformed JSON or date |
| 400 | `PERSON_NAME_MISSING` | No current person on the request |
| 403 | `NOT_MEETING_CREATOR` | Task add, edit, delete by someone else |
| 403 | `NOT_TASK_ASSIGNEE` | Status change by someone else |
| 404 | `MEETING_NOT_FOUND`, `TASK_NOT_FOUND` | Missing, or task not in that meeting |
| 422 | `ASSIGNEE_NOT_ATTENDEE` | Assignee is not on the meeting |
| 500 | `INTERNAL_ERROR` | Anything unexpected (logged server-side) |

### Business rule enforcement

Rules BR-01 to BR-10 and where each is enforced (service and database) are tabled in
[data-model.md](data-model.md#business-rules). Task writes lock the task row for the
transaction, so a reassignment and a status change cannot overwrite each other.

## Database Design

Four tables: `person`, `meeting`, `meeting_attendee`, `task`. A composite foreign key from
`task (meeting_id, assignee_id)` to `meeting_attendee` makes an assignee who is not an
attendee impossible at the database level. Full definitions are in
[data-model.md](data-model.md).

## API Summary

Base path `/api/v1`. Full schemas are in [contracts/openapi.yaml](contracts/openapi.yaml).

| Need | Method and path | Success |
|------|-----------------|---------|
| Name entry | `POST /people` | 200 |
| Calendar | `GET /meetings?from=&to=` | 200 |
| Previous Meetings | `GET /meetings` (newest date first) | 200 |
| Create meeting | `POST /meetings` | 201 |
| Meeting details | `GET /meetings/{meetingId}` | 200 |
| Attendees | `GET /meetings/{meetingId}/attendees` | 200 |
| Add task | `POST /meetings/{meetingId}/tasks` | 201 |
| Edit task | `PUT /meetings/{meetingId}/tasks/{taskId}` | 200 |
| Delete task | `DELETE /meetings/{meetingId}/tasks/{taskId}` | 204 |
| Change status | `PATCH /tasks/{taskId}/status` | 200 |
| My Tasks | `GET /me/tasks` | 200 |

Attendees are added only as part of `POST /meetings`, because the spec fixes them at creation.
There is no endpoint to list people.

## Testing Strategy

| Level | Covers |
|-------|--------|
| Backend unit (Mockito) | Every business rule, allowed and refused; name normalization |
| Backend integration (MockMvc, MySQL schema `mat_test`) | Every endpoint, success and each error code; constraints; migration |
| Frontend unit (Vitest) | Month builder, session service, guard, interceptor, API services, board rollback |
| End to end (Playwright) | BRD Sheba/Rahul/John scenario at desktop size and at 360 px |

## Delivery Order

1. Project skeletons, database migration, error handling.
2. Name entry, meetings, calendar (User Story 1).
3. Creator task management (User Story 2).
4. My Tasks and status changes (User Story 3).
5. Previous Meetings (User Story 4).
6. Responsive pass, end-to-end tests, quickstart validation (User Story 5).

Each story includes its tests and a responsive layout from the start; step 6 verifies.

## Project Structure

### Documentation (this feature)

```text
specs/001-meeting-action-tracker/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/openapi.yaml
├── checklists/requirements.md
└── tasks.md                  # created later by /speckit-tasks
```

### Source Code (repository root)

```text
backend/     # Spring Boot (detailed above)
frontend/    # Angular (detailed above)
```

**Structure Decision**: Two independent projects in one repository, as Principle I requires.

## Risks

| Risk | Mitigation |
|------|------------|
| Anyone can act as anyone by typing a name | Accepted by the spec; run on a trusted network only |
| Meeting visibility was defaulted, not decided | The filter would sit in `MeetingService` and its two queries |
| Integration tests need the local MySQL server | Setup steps in quickstart.md; unit tests need no database |

## Complexity Tracking

No violations. An earlier conflict between Principle VI and the creator and assignee checks was
resolved by constitution amendment v1.0.1.
