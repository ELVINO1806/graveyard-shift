# Implementation Plan

- [x] 1. Scaffold the static site shell
  - Create `index.html` with header (title, language toggle, view switch), task form section, main list section, and graveyard section
  - Create `css/styles.css` with graveyard theme tokens as custom properties on `:root` and base layout
  - Create empty ES module files `js/app.js`, `js/store.js`, `js/monsters.js`, `js/i18n.js` and wire `app.js` into `index.html` with `<script type="module">`
  - Add MIT `LICENSE` at repo root and confirm `.kiro/` is not excluded by any `.gitignore`
  - _Requirements: 8.5_

- [x] 2. Build the i18n module
  - [x] 2.1 Create the EN/ID dictionary in `js/i18n.js` covering app chrome, form labels, state names, graveyard strings, empty states, and time-unit keys, following `.kiro/steering/i18n.md`
    - _Requirements: 7.1, 7.4_
  - [x] 2.2 Implement `t(key, params)`, `setLang(lang)` with persistence to `graveyard-shift.lang.v1`, `formatDate(iso)` via `Intl.DateTimeFormat`, and `relativeLabel(task, now)` composing "in X" / "overdue by X" from unit keys
    - _Requirements: 7.2, 7.3, 7.4, 4.2_

- [x] 3. Build the store (persistence and CRUD)
  - [x] 3.1 Implement `loadTasks` / `saveTasks` against `graveyard-shift.tasks.v1` with try/catch corruption fallback to an empty list
    - _Requirements: 8.1, 8.2, 8.4_
  - [x] 3.2 Implement `addTask`, `updateTask`, `completeTask` (stamps `completedAt`), and `deleteTask`; every mutation saves immediately
    - _Requirements: 1.1, 2.2, 2.3, 5.1_
  - [x] 3.3 Implement first-run seeding guarded by a seeded flag: three demo tasks at +5 days, +5 hours, and −2 days relative to first load
    - _Requirements: 8.3_

- [x] 4. Build the monster state machine and rendering
  - [x] 4.1 Implement pure `monsterState(task, now)` with the 72h / 24h / 0 thresholds and the `completedAt` → defeated override
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_
  - [x] 4.2 Implement `monsterType(id)` (hash of id mod 4) and four inline SVG monster variants (ghost, pumpkin-head, skeleton, bat)
    - _Requirements: 4.4_
  - [x] 4.3 Implement `renderCard(task, now)` producing a card with `data-state`, SVG monster, title, locale-formatted deadline, countdown label, translated state chip, and complete/edit/delete buttons
    - _Requirements: 4.1, 4.2, 4.3_
  - [x] 4.4 Implement `renderTombstone(task)` for defeated tasks in the graveyard (no complete action offered)
    - _Requirements: 5.2, 5.4_

- [x] 5. Style the costume
  - Write `[data-state]` CSS rules: scale, palette, and animation intensity per state (calm small/slow → critical large/shaking → risen undead palette with glitch keyframes)
  - Style the defeat transition: on completion the card animates collapse/fade into its tombstone form
  - Style form, view switch, graveyard section, tombstones, and both empty states in the graveyard theme
  - _Requirements: 4.1, 5.1, 2.4, 6.3_

- [x] 6. Wire the app (app.js)
  - [x] 6.1 Implement boot sequence: restore language, load tasks, bind form/toggle/view events, initial render of both views, start the 30-second tick that re-renders when a state or countdown signature changes
    - _Requirements: 3.6, 7.3, 8.2_
  - [x] 6.2 Implement form handling with validation: non-empty trimmed title and valid deadline required, translated inline error messages, optional notes stored
    - _Requirements: 1.1, 1.2, 1.3, 1.4_
  - [x] 6.3 Implement delegated actions: complete (defeat + move to graveyard), delete (single confirmation), and inline edit that re-derives state from the new deadline
    - _Requirements: 2.2, 2.3, 5.1, 5.3_
  - [x] 6.4 Implement view switching between main list and graveyard without reload and without losing in-progress form input; main list sorted by deadline ascending
    - _Requirements: 2.1, 6.1, 6.2, 6.4_
  - [x] 6.5 Implement the language toggle: full re-render in the other language, data and form input preserved
    - _Requirements: 7.2_

- [ ] 7. Verify against the state matrix
  - Run `node --check` on all JS files (the PostFileSave hook should already enforce this)
  - Manually verify tasks at +5 days / +2 days / +5 hours / −1 hour / completed show the correct state, palette, countdown, and view in both EN and ID
  - Verify reload persistence (tasks, language, tombstones) and that seeding happens exactly once
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 7.2, 8.2, 8.3_

- [ ]* 8. Optional: WebAudio rise/defeat stings
  - Generate a short oscillator sting in code (no audio files) played when a monster is first seen risen and when one is defeated, behind a mute toggle that defaults to on-demand (first user gesture)
  - _Requirements: 5.1_

- [ ]* 9. Optional: extra monster variants and fog overlay
  - Add two more SVG body variants and a CSS fog layer over the graveyard section if time remains after task 7 passes
  - _Requirements: 4.4_
