# Requirements Document

## Introduction

Graveyard Shift is a haunted deadline tracker: every task is a monster whose condition is
the time remaining until its deadline. This spec covers the MVP — a single-page web app with
no backend — in which users create tasks with deadlines, watch their monsters grow and
redden as deadlines approach, defeat monsters by completing tasks, and face the monsters
that "rise" when deadlines pass in a dedicated Graveyard view. The app launches in English
with a Bahasa Indonesia toggle and persists everything in the browser.

Monster states are always derived from `(deadline, completedAt, now)`; nothing about a
monster's state is stored. The state thresholds are: **calm** (more than 72 hours left),
**growing** (24–72 hours left), **critical** (0–24 hours left), **risen** (deadline passed,
task not completed), **defeated** (task completed).

## Requirements

### Requirement 1

**User Story:** As a user, I want to create a task with a title and a deadline, so that a
monster is born whose life is tied to that deadline.

#### Acceptance Criteria

1. WHEN the user submits the task form with a non-empty title and a valid deadline THEN
   the system SHALL create the task, persist it, and display its monster in the calm,
   growing, or critical state matching the time remaining.
2. IF the title is empty or only whitespace THEN the system SHALL refuse the submission
   and show a validation message without creating a task.
3. IF the deadline is missing or not a valid date/time THEN the system SHALL refuse the
   submission and show a validation message without creating a task.
4. WHEN a task is created THEN the system SHALL accept an optional notes field and store
   it with the task.
5. WHEN a task is created with a deadline already in the past THEN the system SHALL
   display it immediately as risen in the Graveyard view.

### Requirement 2

**User Story:** As a user, I want to see all my living tasks in one list, edit them, and
delete them, so that I can keep my deadlines accurate.

#### Acceptance Criteria

1. WHEN the main view loads THEN the system SHALL list every uncompleted task whose
   deadline has not passed, ordered by deadline ascending (most urgent first).
2. WHEN the user edits a task's title, notes, or deadline and saves THEN the system SHALL
   persist the change and re-derive the monster's state from the new deadline.
3. WHEN the user deletes a task THEN the system SHALL remove it permanently after a
   single confirmation action, from both the main list and the Graveyard view.
4. WHILE the main list is empty THEN the system SHALL show a themed empty-state message
   instead of a blank area.

### Requirement 3

**User Story:** As a user, I want my monsters' condition to reflect exactly how much time
is left, so that urgency is visible at a glance without reading dates.

#### Acceptance Criteria

1. WHEN time remaining until the deadline is more than 72 hours THEN the system SHALL
   classify the monster as calm.
2. WHEN time remaining is more than 24 hours and at most 72 hours THEN the system SHALL
   classify the monster as growing.
3. WHEN time remaining is more than 0 and at most 24 hours THEN the system SHALL classify
   the monster as critical.
4. WHEN the deadline has passed and the task is not completed THEN the system SHALL
   classify the monster as risen.
5. WHEN the task is completed THEN the system SHALL classify the monster as defeated
   regardless of the deadline.
6. WHILE the app is open THEN the system SHALL re-derive every monster's state at least
   every 30 seconds so a monster can grow, turn critical, or rise without a page reload.

### Requirement 4

**User Story:** As a user, I want each monster to look different as its state changes —
bigger, redder, more agitated — and to show a readable countdown, so that I feel the
deadline coming.

#### Acceptance Criteria

1. WHEN a monster is rendered THEN the system SHALL set its visual scale, color palette,
   and animation intensity from its state: calm is smallest and slowest, critical is
   largest and most agitated, risen uses the undead palette with a glitch effect.
2. WHEN a monster is rendered THEN the system SHALL show the task title, the deadline
   formatted for the active locale, and a relative countdown label (for example
   "in 3 hours" or "overdue by 2 days").
3. WHEN a monster is rendered THEN the system SHALL show a text state label (translated)
   in addition to color, so state is never communicated by color alone.
4. WHEN monsters are rendered THEN the system SHALL vary the monster's appearance (body
   type) deterministically from the task id so different tasks look like different
   monsters while a given task always looks the same.

### Requirement 5

**User Story:** As a user, I want completing a task to defeat its monster, so that
finishing work feels like winning a fight.

#### Acceptance Criteria

1. WHEN the user completes a task THEN the system SHALL record the completion time, play
   a defeat animation (the monster collapses into a tombstone), and classify the monster
   as defeated.
2. WHEN a task is defeated THEN the system SHALL remove it from the main list and show it
   as a tombstone in the Graveyard view.
3. WHEN a risen task is completed THEN the system SHALL also defeat it and move it to the
   Graveyard view as a tombstone.
4. IF a task is already defeated THEN the system SHALL NOT offer the complete action for
   it again.

### Requirement 6

**User Story:** As a user, I want a Graveyard view that collects everything dead — risen
monsters and defeated tombstones — so that my failures and victories are both visible in
one haunted place.

#### Acceptance Criteria

1. WHEN the user opens the Graveyard view THEN the system SHALL list all risen tasks
   (overdue, uncompleted) and all defeated tasks, visually distinguished from each other.
2. WHEN a risen task is shown THEN the system SHALL display how long ago its deadline
   passed and still offer the complete and delete actions.
3. WHILE the Graveyard is empty THEN the system SHALL show a themed empty-state message.
4. WHEN the user switches between the main view and the Graveyard view THEN the system
   SHALL switch without a page reload and without losing form input in progress.

### Requirement 7

**User Story:** As an Indonesian user, I want to switch the whole interface between
English and Bahasa Indonesia, so that I can use the app in my own language while English
remains the default.

#### Acceptance Criteria

1. WHEN the app loads for the first time THEN the system SHALL render the interface in
   English.
2. WHEN the user activates the language toggle THEN the system SHALL re-render every
   user-facing string in the other language without a page reload and without losing any
   task data or form input.
3. WHEN the language is switched THEN the system SHALL persist the choice and restore it
   on the next visit.
4. WHEN dates and relative times are displayed THEN the system SHALL format them for the
   active locale (`en-US` or `id-ID`).

### Requirement 8

**User Story:** As a user, I want my tasks to survive a page reload without any account,
so that the tracker is useful immediately and privately.

#### Acceptance Criteria

1. WHEN any task is created, edited, completed, or deleted THEN the system SHALL persist
   the full task list to browser local storage immediately.
2. WHEN the app loads THEN the system SHALL restore the task list from local storage so
   the same monsters appear with states derived from the current time.
3. WHEN the app loads with no stored tasks (first run) THEN the system SHALL seed three
   demo tasks — one calm, one critical, and one already risen — so every state is visible
   immediately, and SHALL NOT seed again on later visits.
4. IF stored data is missing or corrupted THEN the system SHALL start from an empty or
   seeded state without crashing.
5. WHILE the app runs THEN the system SHALL make no network requests except the optional
   font stylesheet; all data stays in the visitor's browser.
