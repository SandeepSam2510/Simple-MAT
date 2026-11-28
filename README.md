# Meeting Action Tracker

A lightweight shared workspace for meetings and action items. Type your name, create meetings on
a shared calendar, assign tasks to attendees, and move your own tasks between **To Do**,
**In Progress**, and **Completed**.

> **There is no login.** Anyone can type any name and act as that person. This is an MVP for a
> trusted group on a trusted network. Do not expose it to the internet.

## Features

- **Name entry:** no passwords, accounts, or roles
- **Shared calendar:** everyone sees every meeting; move between months and pick a date
- **Meetings:** a title, a date, and attendees added by name
- **Tasks:** each belongs to one meeting and is assigned to one attendee
- **My Tasks:** a three-column board with drag-and-drop and a status dropdown
- **Previous Meetings:** every meeting with its date and task count
- **Desktop and phone layouts**

### Who can do what

| Person | Can |
|--------|-----|
| Anyone | View all meetings and create new ones |
| Meeting creator | Add, edit, and delete that meeting's tasks |
| Task assignee | Change the status of their own task |

The backend enforces these rules, not only the screens. Names match regardless of capitals and
surrounding spaces.

## Technology

| Part | Built with |
|------|------------|
| Frontend | Angular 22, Angular CDK |
| Backend | Java 21, Spring Boot 4.1, REST API |
| Database | MySQL 8.0, schema managed by Flyway |
| Tests | JUnit 5, Mockito, Vitest, Playwright |

## Getting started

You need Java 21, Maven 3.9+, Node 22.22.3+ / 24.15+ / 26+, and MySQL 8.0.

```powershell
git clone https://github.com/SandeepSam2510/Simple-MAT.git
cd Simple-MAT
```

### Option 1: start script (Windows)

```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1
```

Then open <http://localhost:4200>. To stop everything:

```powershell
powershell -ExecutionPolicy Bypass -File .\stop.ps1
```

The script expects MySQL Server 8.0 in its default folder,
`C:\Program Files\MySQL\MySQL Server 8.0`. If it cannot log in to your MySQL, it runs a private
copy on port 3307 and keeps its data in `.localdb/`, which git ignores.

To use your own MySQL instead, create the database and user (below), then save the credentials
in a file named `.env.local.ps1`, which git also ignores:

```powershell
$env:MAT_DB_USER = 'mat_app'
$env:MAT_DB_PASSWORD = '<your-password>'
```

### Option 2: by hand

1. In a MySQL administrator session, create the databases and a user:

   ```sql
   CREATE DATABASE mat CHARACTER SET utf8mb4;
   CREATE DATABASE mat_test CHARACTER SET utf8mb4;
   CREATE USER 'mat_app'@'localhost' IDENTIFIED BY '<choose-a-password>';
   GRANT ALL PRIVILEGES ON mat.* TO 'mat_app'@'localhost';
   GRANT ALL PRIVILEGES ON mat_test.* TO 'mat_app'@'localhost';
   ```

2. Set `MAT_DB_USER` and `MAT_DB_PASSWORD` in the terminal that runs the backend. Set
   `MAT_DB_URL` only if MySQL is not at `jdbc:mysql://localhost:3306/mat`. Never commit
   passwords.

3. Start each part in its own terminal:

   ```powershell
   mvn -f backend/pom.xml spring-boot:run     # API on http://localhost:8080
   ```

   ```powershell
   npm --prefix frontend ci
   npm --prefix frontend start                # UI on http://localhost:4200
   ```

## Running the tests

```powershell
mvn -f backend/pom.xml test              # backend unit tests, no database needed
mvn -f backend/pom.xml verify            # adds integration tests; they erase mat_test
npm --prefix frontend test               # frontend unit tests
```

End-to-end tests need both servers running, and add sample records to whatever database the
backend is using:

```powershell
cd frontend
npx playwright install chromium          # once
npm run e2e
```

The [quickstart](specs/001-meeting-action-tracker/quickstart.md) also has manual checks and how
to try the app from a phone.

## API

All paths start with `/api/v1`. Every request except name entry carries the current name,
percent-encoded, in the `X-Person-Name` header.

| Method and path | Purpose |
|-----------------|---------|
| `POST /people` | Enter a name |
| `GET /meetings` | All meetings, or a date range with `from` and `to` |
| `POST /meetings` | Create a meeting |
| `GET /meetings/{id}` | Meeting details with attendees and tasks |
| `GET /meetings/{id}/attendees` | Attendees only |
| `POST /meetings/{id}/tasks` | Add a task |
| `PUT /meetings/{id}/tasks/{taskId}` | Edit a task |
| `DELETE /meetings/{id}/tasks/{taskId}` | Delete a task |
| `PATCH /tasks/{taskId}/status` | Change a task's status |
| `GET /me/tasks` | The current person's tasks |

Request and response shapes and error codes are in the
[OpenAPI contract](specs/001-meeting-action-tracker/contracts/openapi.yaml).

## Project layout

```text
backend/     Spring Boot API: controllers, services (business rules), repositories
frontend/    Angular application
specs/       Specification, plan, data model, API contract, and tasks
.specify/    Spec Kit templates, scripts, and the project constitution
```

This project was built with [Spec Kit](https://github.com/github/spec-kit): specification,
plan, tasks, then implementation.

## Current limitations

- Meetings cannot be edited or deleted, and attendees are fixed when a meeting is created.
- Meetings have a date but no time.
- Others see changes when they open or refresh a screen; there are no live updates.
- Two people who type the same name are treated as the same person.

## Contributing

Work on a branch and merge through a pull request. Check each change against the
[constitution](.specify/memory/constitution.md). API changes update the contract in the same
pull request.
