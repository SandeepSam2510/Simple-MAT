# Meeting Action Tracker

A small shared workspace for meetings and action items. Type your name, create meetings on a
shared calendar, assign tasks to attendees, and move your own tasks between To Do, In Progress,
and Completed.

> **There is no login.** Anyone can type any name and act as that person. Run this only for a
> trusted group on a trusted network.

## Structure

| Folder | Contents |
|--------|----------|
| `frontend/` | Angular 22 single-page application |
| `backend/` | Spring Boot 4.1 REST API on Java 21; all business rules live here |
| `specs/001-meeting-action-tracker/` | Specification, plan, data model, API contract, tasks |
| `.specify/memory/constitution.md` | Project principles every change must follow |

Data is stored in a local MySQL 8.0 database.

## Run it

You need Java 21, Maven 3.9+, Node 22.22.3+ / 24.15+ / 26+, and MySQL 8.0.

**Quickest way (Windows).** From the project folder:

```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1    # then open http://localhost:4200
powershell -ExecutionPolicy Bypass -File .\stop.ps1
```

The script uses your MySQL if `.env.local.ps1` can log in. Otherwise it runs a private MySQL on
port 3307 with its data in `.localdb/` (ignored by git).

**By hand:**

1. Create the databases and a database user once, as described in the
   [quickstart](specs/001-meeting-action-tracker/quickstart.md#one-time-database-setup).
2. Set `MAT_DB_USER` and `MAT_DB_PASSWORD` in your terminal. Never commit them.
3. Start the API and the UI in two terminals:

```powershell
mvn -f backend/pom.xml spring-boot:run     # http://localhost:8080

npm --prefix frontend ci
npm --prefix frontend start                # http://localhost:4200
```

## Test it

See the [quickstart](specs/001-meeting-action-tracker/quickstart.md#test) for unit,
integration, and end-to-end tests, manual checks, and testing from a phone.

## Contributing

Work on a branch and merge through a pull request. Check each change against the
[constitution](.specify/memory/constitution.md). API changes update the
[contract](specs/001-meeting-action-tracker/contracts/openapi.yaml) in the same pull request.
