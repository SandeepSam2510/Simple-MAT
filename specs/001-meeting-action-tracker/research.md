# Research and Decisions: Meeting Action Tracker

Date: 2026-11-28. Tool and version facts were checked on the development machine and against
the npm and Maven Central registries on this date.

## Environment found

Java 21.0.12, Maven 3.9.15, Node 26.13.0, npm 11.20.0, Windows service `MySQL80` running.
Angular CLI is not installed globally. Docker is not installed.

## Versions

- **Decision**: Angular and CDK 22.3, TypeScript 6.0, Spring Boot 4.1.3, Java 21.
- **Rationale**: Angular 22.3 supports Node 26. Spring Boot 4.1 has had several patch releases.
- **Alternatives**: Spring Boot 4.2.0 (first release of its line). Global Angular CLI install
  (unnecessary; `npx @angular/cli@22` creates the project).

## Database

- **Decision**: Local MySQL 8.0 with Flyway migrations.
- **Rationale**: Already installed and running; a real server supports concurrent users.
- **Alternatives**: H2 file database (no setup, but a weaker match for multi-user use);
  PostgreSQL (not installed).

## Integration test database

- **Decision**: A separate schema `mat_test` on the same MySQL server.
- **Rationale**: Tests the real engine, including binary collation and composite foreign keys.
- **Alternatives**: H2 compatibility mode (differs on exactly those features); Testcontainers
  (needs Docker).

## Passing the current person to the API

- **Decision**: Request header `X-Person-Name`, percent-encoded UTF-8.
- **Rationale**: One mechanism for every request, keeps bodies and URLs clean, needs no server
  session. Encoding is needed because headers cannot safely carry non-ASCII names.
- **Alternatives**: Name in each body or query string (repetitive, and DELETE has no body);
  cookie or server session (Principle VI excludes sessions).

## Person records

- **Decision**: A `person` table keyed by a normalized name (Unicode NFC, trimmed,
  lower-cased) with a binary collation; created on first use.
- **Rationale**: Matches the BRD data model and FR-005. The default MySQL collation would also
  ignore accents and merge "José" with "Jose".
- **Alternatives**: Plain name strings on meetings and tasks (no integrity, repeated matching).

## Permission information for the UI

- **Decision**: Responses carry `canManageTasks` and `canChangeStatus`.
- **Rationale**: The frontend renders controls without re-deriving rules (Principle I).
- **Alternatives**: Comparing names in the frontend (duplicates the rule).

## Concurrency

- **Decision**: Pessimistic row lock on a task during edit, delete, and status change;
  `READ COMMITTED` isolation; person creation by insert-if-absent then read.
- **Rationale**: Last saved change wins, as the spec says, without one field silently
  reverting another; simultaneous first use of a name does not fail.
- **Alternatives**: Optimistic locking (surfaces conflicts the spec does not ask users to
  resolve).

## Drag and drop

- **Decision**: Angular CDK drag-and-drop.
- **Rationale**: Works with mouse and touch. The mockup's native HTML drag events are
  unreliable on phones.

## Calendar

- **Decision**: Custom month grid.
- **Rationale**: Only a month view is needed and it must match the mockup.
- **Alternatives**: FullCalendar or similar (large for one view).

## Freshness

- **Decision**: Fetch on page entry and refresh. No polling or push.
- **Rationale**: Satisfies FR-026 and SC-004.

## Pagination

- **Decision**: None. `GET /meetings` returns all summaries.
- **Rationale**: 1,000 small records is within the performance goal. Revisit if exceeded.

## Frontend state

- **Decision**: Signals in components and services; no state library.
- **Rationale**: Each page owns its data; the only shared state is the person's name.
