# Feature Specification: Meeting Action Tracker (MVP)

**Feature Branch**: `001-meeting-action-tracker`

**Created**: 2026-11-28

**Status**: Draft

**Input**: User description: "Build the complete Meeting Action Tracker (MAT) application based
on the provided BRD and interactive mockup. A lightweight shared meeting and task management
platform: name entry with no login or roles, a shared monthly calendar, meeting creation with
attendees by name, meeting details with creator-managed tasks, a My Tasks board with
drag-and-drop status changes by the assignee only, previous meetings, a centralized shared
workspace, three-item navigation, and desktop and mobile layouts."

**Source documents**: `Meeting-Action-Tracker-BRD.docx` (v1.0, 6 September 2026) and
`meeting-action-tracker-mockup.html`. The BRD and the description above govern behavior; the
mockup governs visual direction only. Where the mockup behaves differently, this spec wins.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Enter a name and share meetings on the calendar (Priority: P1)

A person opens the application, types their name, and lands on a monthly calendar. They move
between months, select a date, and create a meeting with a title and attendee names. Another
person on a different device enters their own name and finds that meeting on the same date.

**Why this priority**: Identification, the calendar, and shared meetings are the base that
every other capability depends on.

**Independent Test**: Create a meeting as "Sheba" on one device, then enter "Rahul" (an
attendee) on another device and open the meeting from the calendar.

**Acceptance Scenarios**:

1. **Given** the name entry screen, **When** a person enters "Sheba" and continues, **Then**
   the calendar for the current month appears and "Sheba" is shown as the current person.
2. **Given** the name entry screen, **When** the name is empty or only spaces, **Then** the
   person cannot continue.
3. **Given** the calendar, **When** the person selects previous or next month, **Then** that
   month is shown with its meetings on the correct dates.
4. **Given** the calendar, **When** the person selects a date, **Then** a create-meeting form
   opens with that date filled in and the current person pre-added as an attendee.
5. **Given** a completed form with a title, date, and attendees "Sheba", "Rahul", "John",
   **When** the person submits it, **Then** the meeting is saved, its details open, and it
   appears on that calendar date.
6. **Given** a form without a title or without a date, **When** it is submitted, **Then** no
   meeting is created and the missing field is identified.
7. **Given** Sheba created a meeting that includes Rahul, **When** Rahul enters his name on
   another device, **Then** he sees the meeting and can open it.

---

### User Story 2 - Manage tasks inside a meeting (Priority: P1)

The meeting creator opens a meeting, reviews its title, date, attendees, and tasks, and adds,
edits, or deletes tasks, assigning each to one attendee. Others who open the meeting can read
the tasks but not change the task list.

**Why this priority**: Tracking action items is the product's core purpose.

**Independent Test**: As the creator, add, edit, and delete tasks; then open the same meeting
as another attendee and confirm no add, edit, or delete controls are available.

**Acceptance Scenarios**:

1. **Given** a meeting opened by its creator, **When** they add "Prepare presentation"
   assigned to Rahul, **Then** the task appears with status To Do.
2. **Given** an existing task, **When** the creator changes its title or assignee, **Then** the
   change is saved and its status is unchanged.
3. **Given** an existing task, **When** the creator deletes it and confirms, **Then** it no
   longer appears in the meeting or in the assignee's My Tasks.
4. **Given** the task form, **When** the title is empty or no attendee is selected, **Then**
   the task is not saved.
5. **Given** a person who is not the creator, **When** they open the meeting, **Then** they see
   all tasks with assignee and status but cannot add, edit, or delete any.
6. **Given** a person who is not the creator, **When** an attempt to add, edit, or delete a
   task reaches the system by any route, **Then** the system rejects it and nothing changes.

---

### User Story 3 - Track my own tasks (Priority: P1)

A person opens My Tasks and sees only the tasks assigned to their name, in To Do, In Progress,
and Completed columns. They move a task by dragging it or by choosing a new status directly.
Others viewing the meeting see the updated status.

**Why this priority**: It closes the loop from assignment to completion.

**Independent Test**: As Rahul, move a task from To Do to Completed, then open the meeting as
Sheba and confirm it shows Completed.

**Acceptance Scenarios**:

1. **Given** tasks assigned to several people, **When** Rahul opens My Tasks, **Then** only
   Rahul's tasks appear, each in its status column and labeled with its meeting title.
2. **Given** a task in To Do, **When** Rahul drags it to In Progress, **Then** the new status
   is saved and the task stays in that column after reloading.
3. **Given** a task, **When** Rahul picks a status directly without dragging, **Then** the
   status is saved and the card moves to the matching column.
4. **Given** a meeting's details, **When** the current person views a task assigned to them,
   **Then** they can change its status; for tasks assigned to others the status is read-only.
5. **Given** a person who is not the assignee (including the meeting creator), **When** a
   status change reaches the system by any route, **Then** it is rejected and nothing changes.
6. **Given** a status change that cannot be saved, **When** the failure occurs, **Then** the
   task returns to its previous column and the person is told the change was not saved.

---

### User Story 4 - Revisit previous meetings (Priority: P2)

A person opens Previous Meetings to find meetings that were created earlier, each showing its
title, date, and task count, and opens one to see its details.

**Why this priority**: Useful for follow-up, but the calendar already gives access to meetings.

**Independent Test**: Create meetings with different task counts, open Previous Meetings, check
the counts, and open one.

**Acceptance Scenarios**:

1. **Given** saved meetings, **When** the person opens Previous Meetings, **Then** each entry
   shows title, date, and task count, ordered from newest meeting date to oldest.
2. **Given** an entry in the list, **When** it is selected, **Then** that meeting's details open.
3. **Given** no meetings to show, **When** the list opens, **Then** an empty-state message
   appears.

---

### User Story 5 - Use the application on a phone (Priority: P2)

A person completes every action on a narrow screen: entering a name, browsing the calendar,
creating a meeting, managing tasks, and updating status.

**Why this priority**: Required by the BRD, and it builds on the screens from earlier stories.

**Independent Test**: Run User Stories 1 to 4 on a 360-pixel-wide screen.

**Acceptance Scenarios**:

1. **Given** a narrow screen, **When** the person uses the application, **Then** the three
   destinations are reachable from a bottom navigation bar and no page scrolls horizontally.
2. **Given** My Tasks on a narrow screen, **When** it opens, **Then** the three columns are
   stacked and status can be changed by touch without dragging.

### Edge Cases

- Names differing only in capitalization or surrounding spaces ("Rahul", " rahul ") refer to
  the same person.
- Two different people who type the same name are treated as one person; this is an accepted
  MVP limitation.
- The same attendee added twice to a meeting appears once.
- If every attendee is removed from the create form, the creator is added back as attendee.
- Many meetings on one date: the date cell stays readable and every meeting remains reachable.
- Very long titles or names wrap or truncate without breaking the layout.
- Meetings may be dated in the past or the future.
- A task deleted by the creator while the assignee is changing its status: the assignee is told
  the task no longer exists and the view refreshes.
- Two edits to the same task close together: the last saved change wins.
- The shared system is unreachable: the person sees an error with a way to retry, and the
  application never presents locally held data as saved.
- Text entered as a title or name is always shown as plain text.

## Requirements *(mandatory)*

### Functional Requirements

**Identification**

- **FR-001**: System MUST require a non-empty name before showing any other screen.
- **FR-002**: System MUST NOT offer login, passwords, authentication, or role selection.
- **FR-003**: System MUST treat the entered name as the current person until they switch names
  or end the browser session, and MUST display it on every screen.
- **FR-004**: Users MUST be able to switch to a different name.
- **FR-005**: System MUST match names ignoring capitalization and surrounding spaces, and
  display each name as it was first entered.

**Calendar and meetings**

- **FR-006**: System MUST show a monthly calendar, opening on the current month with today
  highlighted.
- **FR-007**: Users MUST be able to move to the previous and next month, across years.
- **FR-008**: System MUST show each visible meeting on its scheduled date and let users open it.
- **FR-009**: Users MUST be able to start a new meeting by selecting a date or using a
  new-meeting action.
- **FR-010**: Anyone MUST be able to create a meeting; title and date are required.
- **FR-011**: Users MUST be able to add and remove attendee names while creating a meeting.
- **FR-012**: System MUST store for each meeting a unique ID, title, date, creator name, and
  attendee names.
- **FR-013**: Every person MUST be able to see every meeting on the calendar, in meeting
  details, and in Previous Meetings.
- **FR-014**: Meeting details MUST show title, date, attendees, and tasks with each task's
  assignee and status.

**Tasks**

- **FR-015**: Only the meeting creator MUST be able to add, edit (title and assignee), and
  delete that meeting's tasks. Deletion MUST ask for confirmation.
- **FR-016**: Each task MUST have a unique ID, title, exactly one meeting, exactly one
  assignee, and a status.
- **FR-017**: The assignee MUST be one of the attendees of the task's meeting.
- **FR-018**: New tasks MUST have status To Do.
- **FR-019**: Status MUST be one of To Do, In Progress, or Completed, and any status may change
  to any other.
- **FR-020**: Only the assigned person MUST be able to change a task's status.
- **FR-021**: The rules in FR-010 and FR-015 to FR-020 MUST be enforced by the shared system
  itself, not only by hiding controls on screen.

**My Tasks and Previous Meetings**

- **FR-022**: My Tasks MUST show only tasks assigned to the current person, from all meetings,
  in three columns: To Do, In Progress, Completed.
- **FR-023**: Users MUST be able to change status by drag-and-drop and by a direct control that
  works by touch and keyboard.
- **FR-024**: Previous Meetings MUST list all previously created meetings with
  title, date, and task count, newest meeting date first, and let users open each.

**Shared workspace, navigation, and layout**

- **FR-025**: All meetings, attendees, and tasks MUST be stored centrally and survive restarts;
  data held only in a person's browser MUST NOT be the source of any shared information.
- **FR-026**: A saved change MUST be visible to other people the next time they open or
  refresh the relevant view.
- **FR-027**: Navigation MUST offer only Calendar, My Tasks, and Previous Meetings. There MUST
  be no Admin, User Management, Reports, Analytics, or Dashboard pages.
- **FR-028**: All screens and actions MUST work on desktop and mobile widths.
- **FR-029**: The interface MUST follow the mockup's visual direction: light background,
  blue-teal primary accent, rounded cards with subtle shadows, per-person avatar colors, and
  generous spacing.
- **FR-030**: System MUST show clear messages for validation failures, rejected actions, and
  failed saves.

### Key Entities *(include if feature involves data)*

- **Person**: Someone identified only by a name. Has an internal ID and a name. May attend many
  meetings and be assigned many tasks.
- **Meeting**: Has an ID, title, date, creator name, and one or more attendee names. Contains
  zero or more tasks.
- **Task**: Has an ID, title, assignee name, and status. Belongs to exactly one meeting and is
  assigned to exactly one attendee of that meeting.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time user reaches the calendar within 15 seconds of opening the
  application.
- **SC-002**: A user can create a meeting with three attendees in under 1 minute.
- **SC-003**: A meeting creator can add three assigned tasks in under 2 minutes.
- **SC-004**: A saved change is visible to another person on another device within 5 seconds of
  that person opening or refreshing the view.
- **SC-005**: Screens show their content within 2 seconds with 20 concurrent users and 1,000
  meetings stored.
- **SC-006**: 100% of attempts to change tasks or statuses without permission are rejected.
- **SC-007**: The BRD end-to-end scenario (Sheba, Rahul, John) passes in full on both a desktop
  and a phone.
- **SC-008**: 90% of first-time users update a task's status without help.
- **SC-009**: All screens are usable at a 360-pixel width with no horizontal scrolling.

## Assumptions

- Name-based identification is a convenience, not security. Anyone can type any name and act as
  that person. The MVP is intended for a small, trusted group.
- Meetings cannot be edited or deleted after creation, and attendees are fixed at creation.
  Neither source document asks for these.
- A meeting has a date only, with no time of day, duration, or location.
- The creator is pre-added as an attendee and may remove themself; they remain the creator.
- "Previous Meetings" means previously created meetings, including today's and future-dated
  ones, matching the description and the mockup.
- Live push updates are not required; opening or refreshing a view fetches current data.
- The name may be remembered for the current browser session so a reload does not ask again.
- Meeting visibility (FR-013) is a default chosen because no decision was given. The BRD also
  says attendees see meetings associated with their name, and the mockup filters by attendee.
- Mobile uses a bottom navigation bar, following BRD Screen 8.
- On narrow screens, selecting a date that already has meetings lists them together with a
  new-meeting action; selecting an empty date opens the create form directly.
- The mockup lets any viewer add tasks and change any status. The BRD and description restrict
  these, and this spec follows them.
- The mockup's sample meetings are illustrations; the application starts with no data.
- Name entry shows the mockup's three example names as shortcuts, added at the owner's request to
  match the mockup. Any other name can be typed.
- The interface is in English only.
- Out of scope: comments, attachments, notifications, email or external calendar integration,
  recurring meetings, analytics, reports, AI features, and multiple organizations.
