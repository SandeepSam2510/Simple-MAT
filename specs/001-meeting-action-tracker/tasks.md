---

description: "Task list for the Meeting Action Tracker MVP"
---

# Tasks: Meeting Action Tracker (MVP)

**Input**: Design documents from `specs/001-meeting-action-tracker/`: [plan.md](plan.md),
[spec.md](spec.md), [data-model.md](data-model.md), [contracts/openapi.yaml](contracts/openapi.yaml),
[research.md](research.md), [quickstart.md](quickstart.md)

**Tests**: Included. Constitution Principle XI requires them. In each story, write the tests
first and see them fail before implementing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with its neighbors (different files, no unfinished dependency)
- **[Story]**: User story from spec.md (US1 to US5)

## Path Conventions

- `BE` = `backend/src/main/java/com/mat`
- `BT` = `backend/src/test/java/com/mat`
- `FE` = `frontend/src/app`

Paths are relative to the project root. An Angular component named by its `.ts` file includes
its sibling `.html`, `.scss`, and, where tested, `.spec.ts` files.

**Naming**: "data-model.md `Entity.field`" refers to that column in the table of the same
name (for example `MeetingAttendee.position` is `meeting_attendee.position`).

---

## Phase 1: Setup

**Purpose**: Two empty, buildable projects and a database.

- [X] T001 Create `.gitignore` covering `backend/target/`, `frontend/node_modules/`, `frontend/dist/`, `frontend/.angular/`, Playwright output, IDE files, and `.env*`
- [X] T002 [P] Create Maven project `backend/pom.xml` (parent Spring Boot 4.1.3, Java 21, groupId `com.mat`, starters for web MVC, data JPA, validation, Flyway; `flyway-mysql`, `mysql-connector-j`; matching test starters; Surefire runs `*Test`, Failsafe runs `*IT`) and `BE/MatApplication.java`
- [X] T003 [P] Generate the Angular 22.3 project in `frontend/` with `npx @angular/cli@22.3 new` (standalone, routing, SCSS, no SSR, Vitest), then add `@angular/cdk@22.3`; see plan.md "Application structure"
- [X] T004 Create `backend/src/main/resources/application.yml` (datasource from `MAT_DB_URL`, `MAT_DB_USER`, `MAT_DB_PASSWORD` with no password default; `open-in-view: false`; READ COMMITTED isolation; Hibernate `ddl-auto: validate`; Flyway on) and `backend/src/test/resources/application-test.yml` (schema `mat_test`, URL from `MAT_TEST_DB_URL`)
- [X] T005 Create `frontend/proxy.conf.json` forwarding `/api` to `http://localhost:8080` and wire it into the serve target in `frontend/angular.json`
- [ ] T006 Confirm schemas `mat` and `mat_test` and user `mat_app` exist and the env variables are set, following `specs/001-meeting-action-tracker/quickstart.md` (the project owner runs the SQL and chooses the password; never write it to a file)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Schema, entities, current-person handling, errors, and the app frame.

**CRITICAL**: No user story starts until this phase is complete.

### Database and backend

- [X] T007 Create `backend/src/main/resources/db/migration/V1__schema.sql` with all tables, types, collation, keys, indexes, checks, and the composite foreign key for data-model.md `Person.id`, `Person.name`, `Person.name_key`, `Person.created_at`, `Meeting.id`, `Meeting.title`, `Meeting.meeting_date`, `Meeting.created_by_id`, `Meeting.created_at`, `MeetingAttendee.meeting_id`, `MeetingAttendee.person_id`, `MeetingAttendee.position`, `Task.id`, `Task.meeting_id`, `Task.assignee_id`, `Task.title`, `Task.status`, `Task.created_at`, `Task.updated_at`
- [X] T008 [P] Write `BT/common/name/NameNormalizerTest.java` for the `name_key` rule (data-model.md `Person.name_key`) and name input rules (data-model.md `Person.name`), including accented names staying distinct
- [X] T009 Implement `BE/common/name/NameNormalizer.java` (display form and key) per data-model.md `Person.name` and `Person.name_key`
- [X] T010 [P] Create `BE/person/Person.java` and `BE/person/PersonRepository.java` (find by key; insert-if-absent native query) per data-model.md `Person.id`, `Person.name`, `Person.name_key`, `Person.created_at`
- [X] T011 [P] Create `BE/meeting/Meeting.java`, `BE/meeting/MeetingAttendee.java`, `BE/meeting/MeetingAttendeeId.java`, and `BE/meeting/MeetingRepository.java` per data-model.md `Meeting.id`, `Meeting.title`, `Meeting.meeting_date`, `Meeting.created_by_id`, `Meeting.created_at`, `MeetingAttendee.meeting_id`, `MeetingAttendee.person_id`, `MeetingAttendee.position`
- [X] T012 Create `BE/task/Task.java`, `BE/task/TaskStatus.java`, and `BE/task/TaskRepository.java` per data-model.md `Task.id`, `Task.meeting_id`, `Task.assignee_id`, `Task.title`, `Task.status`, `Task.created_at`, `Task.updated_at`
- [X] T013 [P] Create error codes and domain exceptions in `BE/common/error/` and the problem-details `BE/common/web/ApiExceptionHandler.java` per plan.md "Exception handling" and the `Problem` schema in contracts/openapi.yaml (also covers malformed JSON, bad dates, and non-numeric IDs as 400)
- [X] T014 Create `BE/common/web/CurrentPerson.java`, `BE/common/web/CurrentPersonArgumentResolver.java`, and `BE/common/web/WebConfig.java` (decode and normalize `X-Person-Name`; 400 `PERSON_NAME_MISSING`; reading never creates a person)
- [X] T015 Create `BT/support/ApiIntegrationTest.java` (base class: test profile, MockMvc, table cleanup, encoded person header helper) and `BT/support/SchemaIT.java` (migration applies; duplicate `name_key`, duplicate attendee, non-attendee assignee, and invalid status are refused by the database)

### Frontend

- [X] T016 [P] Add design tokens and base styles from the mockup in `frontend/src/styles/tokens.scss`, `frontend/src/styles/base.scss`, and `frontend/src/styles.scss`
- [X] T017 [P] Create DTO types in `FE/core/models/api.models.ts` matching every schema in contracts/openapi.yaml
- [X] T018 [P] Write `FE/core/session/person-session.service.spec.ts` and `FE/core/session/name.guard.spec.ts` (persist in `sessionStorage`, clear, redirect with `returnUrl`)
- [X] T019 Implement `FE/core/session/person-session.service.ts` (signal plus `sessionStorage` key `mat.personName`, tolerant of storage errors) and `FE/core/session/name.guard.ts`
- [X] T020 [P] Write `FE/core/http/person-name.interceptor.spec.ts` and `FE/core/http/api-error.spec.ts` (encoding of non-ASCII names; mapping of each problem code)
- [X] T021 Implement `FE/core/http/person-name.interceptor.ts` and `FE/core/http/api-error.ts` (`PERSON_NAME_MISSING` clears the session and goes to `/welcome`)
- [X] T022 [P] Create shared pieces `FE/shared/avatar/avatar.ts` (per-person color from the mockup), `FE/shared/empty-state/empty-state.ts`, `FE/shared/error-banner/error-banner.ts` (with retry), `FE/shared/toast/toast.service.ts`, and `FE/shared/toast/toast.ts`
- [X] T023 Create `FE/layout/app-shell.ts`, `FE/layout/top-bar.ts` (name, avatar, "Switch"), and `FE/layout/nav-bar.ts` (exactly Calendar, My Tasks, Previous Meetings); set up `FE/app.routes.ts` and `FE/app.config.ts` (router, HttpClient, interceptor)

**Checkpoint**: Both projects build; `mvn -f backend/pom.xml verify` and the frontend tests pass.

---

## Phase 3: User Story 1 - Enter a name and share meetings on the calendar (Priority: P1) 🎯 MVP

**Goal**: Enter a name, browse months, create a meeting, and open it from another device.

**Independent Test**: Create a meeting as "Sheba", then enter "Rahul" in a second window and
open the meeting from the calendar.

### Tests for User Story 1

- [X] T024 [P] [US1] Write `BT/person/PersonServiceTest.java` and `BT/person/PersonApiIT.java` for `POST /people` (create, reuse with different case and spaces, invalid name, concurrent first use)
- [X] T025 [P] [US1] Write `BT/meeting/MeetingServiceTest.java` covering BR-02, BR-03, BR-04, creator added when attendees are empty, and `canManageTasks`
- [X] T026 [P] [US1] Write `BT/meeting/MeetingApiIT.java` for `POST /meetings`, `GET /meetings?from=&to=`, `GET /meetings/{id}`, and `GET /meetings/{id}/attendees`, with every error response in contracts/openapi.yaml
- [X] T027 [P] [US1] Write `FE/features/calendar/month.util.spec.ts` (Sunday-first whole weeks, leap year, year boundaries, no time-zone shift)

### Implementation for User Story 1

- [X] T028 [US1] Implement `BE/person/PersonService.java` (resolve or create by data-model.md `Person.name_key`; keep first display `Person.name`), `BE/person/PersonController.java`, and DTOs `BE/person/dto/IdentifyPersonRequest.java`, `BE/person/dto/PersonResponse.java`
- [X] T029 [P] [US1] Create `BE/task/dto/TaskResponse.java`, `BE/task/TaskMapper.java` (`canChangeStatus` from the current person), and `BE/task/TaskQueryService.java` (tasks of a meeting; task counts for many meetings in one query)
- [X] T030 [P] [US1] Create `BE/meeting/dto/CreateMeetingRequest.java` (validation per data-model.md `Meeting.title`, `Meeting.meeting_date`, and the "Input rules" for attendees), `BE/meeting/dto/MeetingSummaryResponse.java`, and `BE/meeting/dto/MeetingDetailResponse.java`
- [X] T031 [US1] Implement `BE/meeting/MeetingService.java` and `BE/meeting/MeetingMapper.java`: create (data-model.md `Meeting.created_by_id` from the current person; `MeetingAttendee.position`), list by date range, details, attendees
- [X] T032 [US1] Implement `BE/meeting/MeetingController.java` with the four endpoints, 201 with `Location`, and the `from`/`to` rules from contracts/openapi.yaml
- [X] T033 [P] [US1] Write `FE/core/api/person-api.service.spec.ts` and `FE/core/api/meeting-api.service.spec.ts`, then implement `FE/core/api/person-api.service.ts` and `FE/core/api/meeting-api.service.ts`
- [X] T034 [P] [US1] Build `FE/features/name-entry/name-entry-page.ts` (mockup welcome panel without sample-name buttons; refuses blank; stores returned name; honors `returnUrl`) and add `/welcome` in `FE/app.routes.ts`
- [X] T035 [P] [US1] Implement `FE/features/calendar/month.util.ts` (`buildMonth`)
- [X] T036 [US1] Build `FE/features/calendar/month-grid.ts` (keyboard-accessible cells, today highlight, up to two pills then "+N more") and `FE/features/calendar/day-sheet.ts`
- [X] T037 [P] [US1] Create `FE/shared/name-chips-input/name-chips-input.ts` (add on Enter or button, remove, case-insensitive duplicates ignored)
- [X] T038 [US1] Build `FE/features/calendar/create-meeting-dialog.ts` (CDK dialog, reactive form, date picker, creator pre-added, field errors)
- [X] T039 [US1] Build `FE/features/calendar/calendar-page.ts` (`?month=YYYY-MM`, previous and next, ignore stale responses, loading and retry states) and add `/calendar` and the default redirects in `FE/app.routes.ts`
- [X] T040 [US1] Build `FE/features/meeting-details/meeting-details-page.ts` showing title, date, attendees, and a read-only task list in `FE/features/meeting-details/task-list.ts`; handle not found; add `/meetings/:id` in `FE/app.routes.ts`

**Checkpoint**: User Story 1 works end to end on its own.

---

## Phase 4: User Story 2 - Manage tasks inside a meeting (Priority: P1)

**Goal**: The creator adds, edits, and deletes tasks; everyone else reads them.

**Independent Test**: Manage tasks as the creator, then open the meeting as another attendee
and confirm there are no management controls and direct API calls are refused.

### Tests for User Story 2

- [X] T041 [P] [US2] Write `BT/task/TaskServiceTest.java` for BR-05, BR-06, BR-07, BR-08: allowed and refused cases; edit keeps status
- [X] T042 [P] [US2] Write `BT/task/MeetingTaskApiIT.java` for `POST`, `PUT`, and `DELETE` task endpoints with 400, 403, 404 (including a task from another meeting), and 422, asserting data is unchanged after each refusal
- [X] T043 [P] [US2] Write `FE/features/meeting-details/meeting-details-page.spec.ts` (controls follow `canManageTasks`; delete needs confirmation)

### Implementation for User Story 2

- [X] T044 [P] [US2] Create `BE/task/dto/CreateTaskRequest.java` and `BE/task/dto/UpdateTaskRequest.java` (data-model.md `Task.title`, `Task.assignee_id`; no status field)
- [X] T045 [US2] Implement add, edit, delete in `BE/task/TaskService.java`, using `MeetingService` for the meeting, creator, and attendees; lock the task row (add the locking query to `BE/task/TaskRepository.java`); set data-model.md `Task.meeting_id` from the path, `Task.status` to `TO_DO`, and `Task.updated_at` on change
- [X] T046 [US2] Implement `BE/task/MeetingTaskController.java` for the three nested endpoints
- [X] T047 [P] [US2] Write `FE/core/api/task-api.service.spec.ts` and implement `add`, `update`, `remove` in `FE/core/api/task-api.service.ts`
- [X] T048 [P] [US2] Create `FE/shared/confirm-dialog/confirm-dialog.ts`
- [X] T049 [P] [US2] Build `FE/features/meeting-details/task-form.ts` (title; assignee limited to attendees; add and edit modes; field errors)
- [X] T050 [US2] Add `FE/features/meeting-details/task-row.ts` and wire add, edit, delete into `task-list.ts` and `meeting-details-page.ts`, reloading after each write and on 403 or 404

**Checkpoint**: User Stories 1 and 2 work.

---

## Phase 5: User Story 3 - Track my own tasks (Priority: P1)

**Goal**: A three-column board of my tasks, with drag-and-drop and direct status changes.

**Independent Test**: As Rahul, move a task to Completed; as Sheba, refresh the meeting and
see Completed, read-only.

### Tests for User Story 3

- [X] T051 [P] [US3] Add BR-09 and BR-10 cases to `BT/task/TaskServiceTest.java`, including the creator being refused and setting the same status
- [X] T052 [P] [US3] Write `BT/task/TaskStatusApiIT.java` for `PATCH /tasks/{taskId}/status` and `GET /me/tasks` (every error; only own tasks; unknown name gets an empty list; order)
- [X] T053 [P] [US3] Write `FE/features/my-tasks/my-tasks-page.spec.ts` (grouping by status; drag and select both save; rollback and message on failure; reload on `TASK_NOT_FOUND`)

### Implementation for User Story 3

- [X] T054 [P] [US3] Create `BE/task/dto/UpdateTaskStatusRequest.java` (data-model.md `Task.status`) and `BE/task/dto/MyTaskResponse.java`
- [X] T055 [US3] Add `changeStatus` to `BE/task/TaskService.java` (row lock, assignee check by `name_key`) and `myTasks` to `BE/task/TaskQueryService.java` with its fetch query in `BE/task/TaskRepository.java`
- [X] T056 [US3] Implement `BE/task/TaskController.java` (status) and `BE/task/MyTasksController.java`
- [X] T057 [US3] Add `changeStatus` and `myTasks` to `FE/core/api/task-api.service.ts` with tests in `task-api.service.spec.ts`
- [X] T058 [P] [US3] Create `FE/shared/status-select/status-select.ts` (To Do, In Progress, Completed with the mockup chip colors; labeled for screen readers)
- [X] T059 [US3] Build `FE/features/my-tasks/kanban-column.ts` and `FE/features/my-tasks/task-card.ts` (CDK drag-and-drop; 300 ms touch start delay; status select; title opens the meeting)
- [X] T060 [US3] Build `FE/features/my-tasks/my-tasks-page.ts` (connected columns, optimistic move with rollback) and add `/my-tasks` in `FE/app.routes.ts`
- [X] T061 [US3] Show `status-select` in `FE/features/meeting-details/task-row.ts` only when `canChangeStatus`, otherwise a read-only chip; handle save failure

**Checkpoint**: All P1 stories work; the BRD walkthrough can be done by hand.

---

## Phase 6: User Story 4 - Revisit previous meetings (Priority: P2)

**Goal**: A list of all meetings with title, date, and task count.

**Independent Test**: Create meetings with differing task counts, check the list, open one.

### Tests for User Story 4

- [X] T062 [P] [US4] Add `GET /meetings` without parameters to `BT/meeting/MeetingApiIT.java` (newest date first, correct counts, empty list, only one of `from` or `to` is 400)
- [X] T063 [P] [US4] Write `FE/features/previous-meetings/previous-meetings-page.spec.ts` (rows, open, empty state)

### Implementation for User Story 4

- [X] T064 [US4] Add the unfiltered newest-first listing to `BE/meeting/MeetingService.java`, `BE/meeting/MeetingRepository.java`, and `BE/meeting/MeetingController.java`
- [X] T065 [US4] Add `listAll` to `FE/core/api/meeting-api.service.ts`, build `FE/features/previous-meetings/previous-meetings-page.ts`, and add `/previous` in `FE/app.routes.ts`

**Checkpoint**: User Stories 1 to 4 work.

---

## Phase 7: User Story 5 - Use the application on a phone (Priority: P2)

**Goal**: Every action works at 360 px width.

**Independent Test**: Run the User Story 1 to 4 tests on a 360 px screen.

### Tests for User Story 5

- [X] T066 [US5] Set up Playwright in `frontend/playwright.config.ts` (desktop and 360 px touch projects; `e2e` script in `frontend/package.json`) and write `frontend/e2e/mobile.spec.ts` (bottom navigation, no horizontal scroll on any screen, status change without dragging)

### Implementation for User Story 5

- [X] T067 [P] [US5] Add the below-720 px bottom navigation to `FE/layout/nav-bar.ts`, `FE/layout/top-bar.ts`, and `FE/layout/app-shell.ts`
- [X] T068 [P] [US5] Make the calendar show dots on narrow screens and open `day-sheet` for dates with meetings (create dialog for empty dates) in `FE/features/calendar/month-grid.ts` and `FE/features/calendar/calendar-page.ts`, with tests
- [X] T069 [P] [US5] Make dialogs full-screen and touch targets at least 44 px in `frontend/src/styles/base.scss`
- [X] T070 [P] [US5] Stack the board columns in `FE/features/my-tasks/my-tasks-page.ts` styles
- [X] T071 [US5] Fix wrapping of long titles and names in meeting details and previous meetings styles under `FE/features/` until `frontend/e2e/mobile.spec.ts` passes

**Checkpoint**: All five stories work on desktop and phone.

---

## Phase 8: Polish and Cross-Cutting Concerns

- [X] T072 [P] Write `frontend/e2e/brd-walkthrough.spec.ts` for BRD section 19 (Sheba, Rahul, John) using separate browser contexts, run on both projects
- [X] T073 [P] Write `README.md`: purpose, structure, constitution link, how to run and test (link quickstart.md), and the trusted-network warning
- [X] T074 [P] Write `BT/meeting/MeetingVolumeIT.java`: 1,000 meetings and 20 concurrent readers answer calendar, previous, and details requests within 2 seconds, with no per-row queries
- [X] T075 Review against constitution I to XI (no HTTP in components, no repository use in controllers, no entities in responses, nothing shared in browser storage, no unused code) and fix findings in `backend/` and `frontend/`
- [ ] T076 Run every step in `specs/001-meeting-action-tracker/quickstart.md`, including restart persistence, backend-down behavior, the `curl` rule check, and a real phone; correct the guide where it differs

---

## Dependencies and Execution Order

### Phase dependencies

```text
Setup -> Foundational -> US1 -> US2 -> US3 -> US5 -> Polish
                          └──> US4 ──────────┘
```

- **US1**: needs Foundational only.
- **US2**: needs US1 (meeting details page and `MeetingService`).
- **US3**: needs US1 and, for creating tasks through the UI, US2. Its tests seed tasks
  directly, and T061 edits `task-row.ts` from T050.
- **US4**: needs US1 only. Task counts are most useful after US2.
- **US5**: needs the screens from US1 to US4.

### Order inside a story

Tests (failing) → DTOs → service → controller → API service → components → routes.

### Shared files (never edit in parallel)

`FE/app.routes.ts`, `task-api.service.ts`, `meeting-api.service.ts`, `TaskService.java`,
`TaskRepository.java`, `meeting-details-page.ts`.

## Parallel Examples

| Story | Can be done together |
|-------|----------------------|
| Foundational | T008, T010, T011, T013, T016, T017, T018, T020, T022 |
| US1 | T024, T025, T026, T027; then T029, T030, T033, T035, T037 |
| US2 | T041, T042, T043; then T044, T047, T048, T049 |
| US3 | T051, T052, T053; then T054, T058 |
| US4 | T062, T063 |
| US5 | T067, T068, T069, T070 |

Backend (T028 to T032) and frontend (T033 to T040) of US1 can proceed side by side, since the
contract fixes the interface. The same holds for US2 and US3.

## Implementation Strategy

1. **First checkpoint (MVP)**: Setup, Foundational, US1. Stop and validate: shared meetings
   work across two windows.
2. **Core product**: add US2, then US3. This is the first version that tracks action items.
3. **Complete**: US4, US5, Polish.

Run the tests and the story's independent test at every checkpoint.

## Notes

- 76 tasks. T006 needs the project owner.
- The git repository root is currently the home folder. Before committing anything, run
  `git init` in the project folder (owner's decision), then branch per constitution.
- The Principle VI wording conflict was resolved by constitution v1.0.1.
- SC-001, SC-002, SC-003, and SC-008 need people to try the application; no task automates
  them.

## Phase 9: Convergence

- [X] T077 CRITICAL Resolve the conflict between Principle VI ("authorization checks" forbidden) and the creator and assignee checks in `backend/src/main/java/com/mat/task/TaskService.java`: the project owner applies the v1.0.1 amendment proposed in plan.md "Complexity Tracking" through `/speckit-constitution`; keep the checks per Constitution VI (contradicts)
- [X] T078 CRITICAL Add integration tests for `PERSON_NAME_MISSING` on `POST /meetings`, `POST`, `PUT`, and `DELETE` task routes, and `PATCH /tasks/{taskId}/status` (nothing changes), plus one test of the `INTERNAL_ERROR` response, under `backend/src/test/java/com/mat/` per Constitution XI (partial)
- [X] T079 CRITICAL Consolidate duplicated frontend logic: dialog panel settings (`calendar-page.ts`, `meeting-details-page.ts`), the busy-set and optimistic status change with rollback (`meeting-details-page.ts`, `my-tasks-page.ts`), person color styles (`avatar.ts`, `month-grid.ts`, `previous-meetings-page.ts`), and the task count label, all under `frontend/src/app/` per Constitution IX (contradicts)
- [ ] T080 CRITICAL Put the project under its own git repository, with the work on a branch for a pull request, after the project owner approves `git init` (the current repository root is the home folder) per Constitution Development Workflow (missing)
- [ ] T081 Run the application against the project owner's own MySQL (databases and user from T006) and complete every step in `specs/001-meeting-action-tracker/quickstart.md`, including restart persistence, backend-down behavior, the `curl` rule check, and a real phone per T006 and T076 (missing)
- [X] T082 Get `frontend/e2e/brd-walkthrough.spec.ts` to pass on both projects, which also proves drag-and-drop in a real browser, and fix what it finds; no end-to-end run has completed (the machine ran out of memory) per SC-007 and US3/AC2 (partial)
- [X] T083 Get `frontend/e2e/mobile.spec.ts` to pass at 360 px and fix any overflow or layout fault it finds per SC-009 and US5/AC1 (partial)
- [X] T084 Write `README.md` at the project root: purpose, structure, constitution link, how to run and test, and the trusted-network warning per T073 (missing)
- [X] T085 Offer a way to retry when saving a task or status fails because the server is unreachable (currently a message only) in `frontend/src/app/features/my-tasks/my-tasks-page.ts` and `frontend/src/app/features/meeting-details/meeting-details-page.ts`, or confirm that repeating the action is enough and align quickstart.md step 12 per Edge Cases "shared system is unreachable" (partial)
- [X] T086 Add the one-time `npx playwright install chromium` step to `specs/001-meeting-action-tracker/quickstart.md` per plan: Testing Strategy (partial)
- [X] T087 Review the Angular CLI leftovers (`frontend/README.md` boilerplate, `frontend/.vscode/`, the `watch` script in `frontend/package.json`) and remove or justify them per Constitution IX (unrequested)

## Phase 10: Mockup fidelity (owner request)

- [X] T088 Match the mockup on name entry (example name shortcuts), calendar header, attendee row, create dialog, and person colors under `frontend/src/app/` per FR-029
- [X] T089 Add `start.ps1` and `stop.ps1` to run the database, API, and UI together, and document them in `README.md`
