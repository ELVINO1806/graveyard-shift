# 🪦 Graveyard Shift

> *Track your deadlines before they rise.*

Graveyard Shift is a haunted deadline tracker built for the **Kiroween 2026 hackathon** (Costume Contest category). Every task is a monster whose health is the time left until its deadline. The closer the deadline, the bigger, angrier, and more agitated the monster grows. Complete a task in time and the monster is defeated. Miss the deadline and it *rises from the grave*.

---

## Live Demo

**[https://elvino1806.github.io/graveyard-shift/](https://elvino1806.github.io/graveyard-shift/)**

---

## How to Run

No build step, no dependencies, no server required.

**Option 1 — open directly:**
```
open index.html
```
Most browsers load ES modules from `file://` without issues. If yours blocks module imports, use Option 2.

**Option 2 — any static server:**
```bash
# Python
python3 -m http.server 8080

# Node (npx)
npx serve .

# VS Code
# Install the "Live Server" extension and click "Go Live"
```
Then visit `http://localhost:8080`.

---

## Features

- **Task CRUD** — add tasks with a title, deadline, and optional notes.
- **Monster state machine** — state derives purely from time remaining; no manual status fields.
- **Defeat animation** — completing a task collapses the monster into a tombstone.
- **Graveyard view** — risen (overdue) monsters and defeated tombstones in one place.
- **Sound stings** — a WebAudio oscillator sting plays on defeat and when a monster first rises (no audio files, volume kept low).
- **Mute toggle** — 🔊/🔇 button in the header; preference persists across sessions.
- **Fog overlay** — a drifting CSS fog layer appears on risen monster cards (CSS-only, stops if `prefers-reduced-motion` is set).
- **EN / ID language toggle** — full Bahasa Indonesia translation; active language persists to localStorage.
- **First-run demo data** — three tasks seeded on first visit to show every monster state immediately.
- **localStorage persistence** — tasks and language survive page refresh; no backend.

---

## Monster State Table

| State    | Condition                        | Visual                              |
|----------|----------------------------------|-------------------------------------|
| `calm`   | > 72 hours until deadline        | Small, green, slow pulse            |
| `growing`| 24–72 hours until deadline       | Medium, orange, faster pulse        |
| `critical`| < 24 hours until deadline       | Large, red, shaking, glowing        |
| `risen`  | Deadline passed, not completed   | Purple undead, glitching + fog      |
| `defeated`| Task completed                  | Muted, struck-through → tombstone  |

State is derived from `(deadline, now)` on every render — never stored. The same task always produces the same state for the same input.

Each task is deterministically assigned one of four monster variants (ghost, pumpkin-head, skeleton, bat) by hashing its `id`. The assignment is stable across reloads and language switches.

---

## How Kiro Was Used

This project was built entirely using the **Kiro CLI** agentic workflow. The `.kiro/` directory is the full audit trail.

### Spec (`./kiro/specs/graveyard-shift-mvp/`)

- **`requirements.md`** — the product requirements in numbered format, referenced by every task (`_Requirements: 3.1, 3.2…_`).
- **`design.md`** — architecture decisions: data model, module boundaries, state machine thresholds, rendering flow.
- **`tasks.md`** — the implementation checklist Kiro worked through, task by task. Each `[x]` checkbox represents a completed implementation step verified against the requirements. Tasks 1–7 are core MVP; tasks 8–9 are optional polish.

### Steering (`./kiro/steering/`)

Steering files are always-on context that Kiro reads before every response:

- **`product.md`** — what the app is, who it's for, the core experience, and explicit non-goals.
- **`tech.md`** — stack constraints (vanilla JS, no build step, no dependencies, oscillator-only audio), quality bar, and hard limits.
- **`structure.md`** — file layout, naming conventions, architecture rules (one-way data flow, `monsters.js` owns the state machine, `store.js` owns localStorage).
- **`i18n.md`** — i18n rules: every string in the dictionary, two locales always complete, `{placeholder}` syntax, `Intl.DateTimeFormat` for dates.

### Hook (`./kiro/hooks/syntax-check.json`)

A `PostFileSave` hook runs `node --check` on every `.js` file after each save, catching syntax errors immediately. This kept every JS file parse-clean throughout development.

### Workflow

Kiro implemented tasks 1–9 in order, treating `tasks.md` checkboxes as the contract:

1. **Scaffold** — `index.html`, `css/styles.css`, empty ES module stubs.
2. **i18n module** — full EN/ID dictionary, `t()`, `setLang()`, `formatDate()`, `relativeLabel()`.
3. **Store** — task CRUD, localStorage persistence, first-run seeding.
4. **Monster state machine** — pure `monsterState()`, four SVG variants, `renderCard()`, `renderTombstone()`.
5. **Styling** — `[data-state]` CSS rules per state, defeat animation, tombstones, graveyard.
6. **App wiring** — boot, form validation, delegated actions, view switching, 30-second tick.
7. **Matrix test** — 59 assertions covering every state/language/edge combination, all passing.
8. **WebAudio stings** — `js/audio.js` with `playDefeat()`/`playRise()`, mute toggle persisted to localStorage.
9. **Fog overlay** — CSS-only `::before` fog on risen cards, `prefers-reduced-motion` respected.

Every code change was verified with `node --check` and the matrix test before the task checkbox was marked `[x]`.

---

## Project Structure

```
graveyard-shift/
  index.html          # single-page app; all views are sections toggled in the DOM
  css/
    styles.css        # theme tokens + all component styles + state variants
  js/
    app.js            # entry point: DOM wiring, view switching, tick loop
    store.js          # task CRUD + localStorage (the ONLY module touching storage)
    monsters.js       # pure state machine + SVG rendering
    i18n.js           # EN/ID dictionary + t(), setLang(), formatDate()
    audio.js          # WebAudio oscillator stings + mute toggle
  .kiro/
    steering/         # product.md, tech.md, structure.md, i18n.md
    specs/
      graveyard-shift-mvp/  # requirements.md, design.md, tasks.md
    hooks/
      syntax-check.json     # PostFileSave → node --check on JS files
  LICENSE             # MIT
  README.md           # this file
```

---

## License

MIT — see [LICENSE](./LICENSE).
