# Meeting Action Tracker (MAT) Constitution

## Core Principles

### I. Frontend and Backend Separation
The Angular frontend and the Spring Boot backend MUST be separate deployable projects
in separate source trees. The frontend MUST NOT contain business logic that determines
the outcome of a rule (for example, whether an action item may be closed). It MAY perform
input validation for user experience, but the backend MUST repeat that validation.
The only permitted interface between the two is the documented REST API.
Rationale: a clean boundary lets each side change and be tested independently.

### II. Angular Component-Based Architecture
The frontend MUST be built from components with single, clear responsibilities.
All communication with the backend MUST go through Angular services; components MUST NOT
call HTTP endpoints directly. Shared UI elements MUST be extracted into reusable components.
Rationale: isolating API access in services keeps components testable and the API
surface in one place.

### III. Layered Spring Boot Architecture
The backend MUST follow the strict layering Controller → Service → Repository → Database.
- Controllers handle HTTP mapping, request validation, and DTO conversion only.
- Services hold business logic and transaction boundaries.
- Repositories handle persistence only.
Controllers MUST NOT call repositories directly, and repositories MUST NOT contain
business rules. Rationale: a fixed flow of dependencies keeps rules in one place.

### IV. Centralized Data in the Database
All shared application data (meetings, action items, owners, and related records) MUST be
stored in the central database. Browser storage (localStorage, sessionStorage, IndexedDB,
cookies) MUST NOT be the primary data source and MUST NOT hold data that other users or
later sessions depend on. Browser storage MAY hold transient UI state only, such as an
unsaved form draft or a collapsed panel. Rationale: a single source of truth prevents
divergent data between clients.

### V. Backend-Enforced Business Rules
Every business rule MUST be enforced in the backend service layer, regardless of what the
frontend checks. A request that violates a rule MUST be rejected with a clear error
response, and the database MUST NOT be left in a partial state (transactions are required
for multi-step writes). Rationale: the backend is the only trustworthy enforcement point.

### VI. Name-Based Identification (MVP Scope)
For the MVP, users are identified by name only. The system MUST NOT implement login,
passwords, authentication, sessions, Admin or User roles, or role-based or credential-based
authorization. Ownership rules based on the current name (meeting creator, task assignee)
are business rules under Principle V.
Any name-based identification MUST be treated as a convenience label, not as security.
Adding authentication or roles is a MAJOR governance change (see Governance).
Rationale: the MVP scope is deliberately limited to reduce complexity.

### VII. RESTful APIs with Explicit DTOs
APIs MUST follow REST conventions: resource-based URLs, correct HTTP methods and status
codes, and consistent error payloads. Every endpoint MUST accept and return dedicated
request and response DTOs; JPA entities MUST NOT be exposed directly through the API.
API changes that remove or rename fields are breaking changes and MUST be versioned or
coordinated with the frontend in the same change. Rationale: explicit DTOs decouple the
contract from persistence and make changes visible.

### VIII. Responsive Design
Every user-facing screen MUST work on both desktop and mobile viewports. Layouts MUST NOT
require horizontal scrolling on a phone-sized screen, and all actions available on desktop
MUST be reachable on mobile. Rationale: users record and review actions from both devices.

### IX. Modular, Readable, Maintainable Code
Code MUST be organized into cohesive modules by feature. Names MUST describe intent.
Functions and classes SHOULD remain small and focused; duplicated logic MUST be
consolidated once it appears in more than one place. Unused code MUST NOT be committed.
Rationale: readable code is cheaper to change safely.

### X. Business-Rule Compatibility for New Features
Every new feature or change MUST be checked against the existing business rules before it
is merged. A change that would violate an existing rule MUST either be redesigned or
trigger a documented amendment to the business rules first. Rationale: features must not
silently erode the agreed behavior.

### XI. Testing of Critical Workflows and APIs
Tests MUST cover the critical business workflows (creating a meeting, adding and updating
action items, assigning owners by name, and marking items complete) and the behavior of
every API endpoint, including error cases. Backend business rules MUST have unit tests in
the service layer; API contracts MUST have integration tests. A feature is not complete
until its critical-path tests pass. Rationale: tests protect the workflows users depend on.

## Technology Stack and Constraints

- Frontend: Angular.
- Backend: Java with Spring Boot.
- Database: a local database instance, used as the single source of shared data.
- Communication: REST APIs with JSON payloads.
- The application is an MVP: no login, passwords, authentication, or Admin/User roles.
- All UI MUST meet Principle VIII (desktop and mobile responsiveness).

## Development Workflow and Quality Gates

- Every change MUST be made on a branch and merged through a pull request.
- Before merge, the build MUST pass and all automated tests MUST pass.
- Reviewers MUST verify compliance with Principles I–XI, with particular attention to
  layer boundaries (III), backend enforcement (V), and DTO usage (VII).
- API changes MUST update the API documentation or contract in the same pull request.
- Any change that adds browser-side persistence of shared data MUST be rejected under
  Principle IV.

## Governance

This constitution supersedes all other development practices for the MAT project.
Amendments require a written proposal describing the change and its rationale, review by
the project maintainers, and a migration note when existing code or data is affected.

Versioning follows semantic versioning:
- MAJOR: removal or redefinition of a principle, or an introduction of authentication or
  roles (which would contradict Principle VI).
- MINOR: a new principle or section, or materially expanded guidance.
- PATCH: clarifications, wording, or typo fixes that do not change meaning.

Compliance: every pull request MUST be checked against this constitution during review.
Deviations MUST be justified in the pull request description and recorded in the project's
complexity or exception notes. Runtime development guidance lives in the project's
contributor documentation and MUST NOT contradict this constitution.

**Version**: 1.0.1 | **Ratified**: 2026-11-28 | **Last Amended**: 2026-11-28
