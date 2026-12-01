# Design Document — Graveyard Shift MVP

## Overview

A zero-dependency static single-page app. Four ES modules with strict one-way data flow:
`store.js` (data) → `monsters.js` (pure state derivation + SVG rendering) → `app.js`
(DOM wiring), with `i18n.js` supplying every user-facing string. State is never stored —
it is always derived from `(deadline, completedAt, now)` — so time itself drives the UI
through a single 30-second tick.

Stack and layout are fixed by `.kiro/steering/tech.md` and `.kiro/steering/structure.md`;
this design works inside those constraints (no build step, no framework, localStorage
only, GitHub Pages hosting).

## Architecture

```
index.html ──loads──> js/app.js (module)
                        ├── js/store.js     CRUD + localStorage + seeding
                        ├── js/monsters.js  monsterState() pure fn + SVG factory
                        └── js/i18n.js      dictionary, t(), setLang()
css/styles.css  theme tokens on :root; costume driven by [data-state] selectors
```

Data flow for every render:
1. `store.list()` returns tasks.
2. `app.js` partitions tasks into *living* (uncompleted, deadline ≥ now) and *graveyard*
   (risen or defeated).
3. Each task renders via `monsters.renderCard(task, now)` which stamps `data-state` on the
   card; CSS does all size/color/motion work from that attribute.
4. A 30 s interval re-runs steps 1–3 only when a derived state or countdown label changed
   (cheap string comparison of a render signature).

## Components and Interfaces

### store.js
- `loadTasks(): Task[]` — parse `graveyard-shift.tasks.v1`; on absence/corruption return
  seed-or-empty per Requirement 8.3/8.4.
- `saveTasks(tasks)` — serialize immediately after every mutation.
- `addTask({title, notes, deadline})`, `updateTask(id, patch)`, `completeTask(id)`,
  `deleteTask(id)` — each mutates, saves, and returns the fresh list.
- `seedTasks(now): Task[]` — three demo tasks at now+5 days (calm), now+5 hours
  (critical), now−2 days (risen); sets a `graveyard-shift.seeded.v1` flag.

### monsters.js
- `monsterState(task, now): 'calm' | 'growing' | 'critical' | 'risen' | 'defeated'`
  — pure. `completedAt` → defeated; else compare `deadline - now` against thresholds
  72 h / 24 h / 0.
- `monsterType(id): 0..3` — small string hash of the task id mod 4; picks the SVG body
  variant (ghost, pumpkin-head, skeleton, bat) so a task's monster is stable.
- `renderCard(task, now): HTMLElement` — builds the card: SVG monster, title, deadline
  (locale-formatted via `i18n.formatDate`), countdown label (`i18n.relativeLabel`),
  translated state chip, action buttons (complete / edit / delete) with `data-action`
  and `data-id` for delegated handling in `app.js`.
- `renderTombstone(task)` — graveyard variant for defeated tasks (no complete action).

### i18n.js
- `DICT = { en: {...}, id: {...} }` — flat dot-namespaced keys per steering/i18n.md.
- `t(key, params?)` — lookup in active locale, `{placeholder}` substitution.
- `setLang(lang)` — persist to `graveyard-shift.lang.v1`, set `<html lang>`, trigger
  re-render via a callback registered by `app.js`.
- `formatDate(iso)` — `Intl.DateTimeFormat(activeLocale, {dateStyle:'medium',
  timeStyle:'short'})`.
- `relativeLabel(task, now)` — composes "in X" / "overdue by X" from unit keys with
  correct plural forms per locale.

### app.js
- Boots: load language, load tasks, bind form + toggle + view switch, initial render,
  start tick.
- Event delegation on the list containers for complete/edit/delete; edit swaps a card
  into an inline form prefilled with the task's values.
- View switch: toggles `hidden` on the two `<section>`s; form state untouched
  (Requirement 6.4).

## Data Models

```js
Task = {
  id: string,               // crypto.randomUUID()
  title: string,            // 1..120 chars after trim
  notes: string,            // may be ""
  deadline: string,         // ISO 8601
  createdAt: string,        // ISO 8601
  completedAt: string|null
}
```

Monster state machine (derived, never stored):

```
                 completedAt set
        ┌──────────────────────────────► DEFEATED
        │
CALM ──(≤72h left)──► GROWING ──(≤24h left)──► CRITICAL ──(deadline passes)──► RISEN
  ▲                                                                          │
  └──────────── deadline edited later / completed ───────────────────────────┘
```

## Error Handling
- Form validation: inline message under the form (translated keys `form.errorTitle`,
  `form.errorDeadline`); no task is created on invalid input (Requirements 1.2, 1.3).
- Storage: `JSON.parse` wrapped in try/catch; corruption falls back to empty list
  (Requirement 8.4). `localStorage` write failures (private mode) are caught and the app
  continues in-memory for the session.
- Fonts CDN failure: CSS falls back to system fonts; layout must not depend on the
  display font loading.

## Testing Strategy
- No test framework (zero-dependency constraint). Verification is:
  - `node --check` on every JS file — enforced during the build by
    `.kiro/hooks/syntax-check.json` (PostFileSave).
  - A manual state-matrix checklist: create tasks at +5 days / +2 days / +5 hours /
    −1 hour / completed and confirm state, palette, countdown, and view placement for
    each, in both languages.
  - Reload test: tasks, language choice, and defeated tombstones persist; seeding does
    not repeat.
