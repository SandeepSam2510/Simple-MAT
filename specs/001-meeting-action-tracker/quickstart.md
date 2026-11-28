# Quickstart and Validation: Meeting Action Tracker

How to run the application and prove it works, once it has been implemented. Commands are
PowerShell, from the project root.

## Prerequisites

- Java 21, Maven 3.9+, Node 22.22.3+ / 24.15+ / 26+, npm
- MySQL 8.0 running locally

## One-time database setup

Run in a MySQL administrator session (MySQL Workbench or the `mysql` client), with your own
password:

```sql
CREATE DATABASE mat CHARACTER SET utf8mb4;
CREATE DATABASE mat_test CHARACTER SET utf8mb4;
CREATE USER 'mat_app'@'localhost' IDENTIFIED BY '<choose-a-password>';
GRANT ALL PRIVILEGES ON mat.* TO 'mat_app'@'localhost';
GRANT ALL PRIVILEGES ON mat_test.* TO 'mat_app'@'localhost';
```

Set the connection in each terminal that runs the backend. Never commit the password.

```powershell
$env:MAT_DB_USER = "mat_app"
$env:MAT_DB_PASSWORD = "<your-password>"
# Optional: $env:MAT_DB_URL (default jdbc:mysql://localhost:3306/mat)
```

## Run

```powershell
# Terminal 1: API on http://localhost:8080
mvn -f backend/pom.xml spring-boot:run

# Terminal 2: UI on http://localhost:4200
npm --prefix frontend ci
npm --prefix frontend start
```

## Test

```powershell
mvn -f backend/pom.xml verify          # unit and integration tests (uses mat_test)
npm --prefix frontend test             # frontend unit tests
npx --prefix frontend playwright install chromium   # once, downloads the test browser
npm --prefix frontend run e2e          # end-to-end, needs both servers running
```

Expected: all pass.

## Manual validation

Use two browser windows, or a computer and a phone.

| # | Step | Expected | Covers |
|---|------|----------|--------|
| 1 | Open the app; try an empty name, then "Sheba" | Empty refused; current month shown | US1, FR-001 |
| 2 | Move back and forward across a year boundary | Correct months and dates | FR-007 |
| 3 | Create "Project Discussion" with Sheba, Rahul, John | Meeting opens and shows on its date | US1 |
| 4 | Add three tasks, one per person | All To Do | US2 |
| 5 | In a second window, enter "rahul" | Shown as "Rahul"; meeting visible; no task management controls | FR-005, US2 |
| 6 | Rahul: My Tasks, drag to In Progress, then select Completed | Only Rahul's task; status persists after reload | US3 |
| 7 | Sheba: refresh the meeting | Rahul's task is Completed and read-only to Sheba | SC-004 |
| 8 | Sheba: edit a task, then delete one | Saved; delete asks to confirm | FR-015 |
| 9 | Open Previous Meetings | Title, date, task count; opens details | US4 |
| 10 | Repeat 1, 3, 6 at 360 px width | Bottom navigation; no horizontal scroll | US5, SC-009 |
| 11 | Restart the backend and reload | Data still present | FR-025 |
| 12 | Stop the backend and change a status | Card returns; error with retry | FR-030 |

## Rule enforcement check

With the backend running, call the API directly as someone who is not the assignee (replace
`1` with a real task ID that is not John's):

```powershell
curl.exe -i -X PATCH http://localhost:8080/api/v1/tasks/1/status `
  -H "X-Person-Name: John" -H "Content-Type: application/json" `
  --data-raw '{\"status\":\"COMPLETED\"}'
```

Expected: `403` with code `NOT_TASK_ASSIGNEE`, and the task unchanged. Error codes are listed
in the [API contract](contracts/openapi.yaml).

## Testing from a phone

Start the UI with `npm --prefix frontend start -- --host 0.0.0.0` and open
`http://<computer-ip>:4200` on a phone on the same network. Windows may ask to allow the
connection. There is no authentication, so do this only on a trusted network.
