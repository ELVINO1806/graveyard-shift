# Project Structure & Conventions — Graveyard Shift

## Repository layout
```
graveyard-shift/
  index.html            # single page; all views are sections toggled in the DOM
  LICENSE               # MIT — must stay at root so GitHub detects it
  README.md             # project overview + how Kiro was used (judging material)
  css/
    styles.css          # all styling; theme tokens as CSS custom properties on :root
  js/
    app.js              # entry point: DOM wiring, view switching, tick loop
    store.js            # task CRUD + localStorage persistence + first-run seeding
    monsters.js         # pure state derivation + monster SVG rendering
    i18n.js             # EN/ID dictionary, t(), locale switching, toggle wiring
  .kiro/
    steering/           # product.md, tech.md, structure.md, i18n.md
    specs/
      graveyard-shift-mvp/   # requirements.md, design.md, tasks.md
    hooks/
      syntax-check.json # PostFileSave -> node --check on JS files
```

## Naming
- Files: lowercase kebab-case (`store.js`, `styles.css`).
- JS: `camelCase` for functions/variables, `PascalCase` only for the monster type names if
  modeled as constants, `UPPER_SNAKE_CASE` for true constants (storage keys, thresholds).
- CSS classes: kebab-case, prefixed by component: `.monster-card`, `.monster-svg`,
  `.graveyard-list`, `.task-form`.
- Monster states are exactly these string literals everywhere: `calm`, `growing`,
  `critical`, `risen`, `defeated`. Never invent synonyms in code.

## Architecture rules
- `monsters.js` owns the state machine. `monsterState(task, now)` is pure: same inputs,
  same state, no DOM access, no storage access.
- `store.js` is the only module that touches `localStorage`. Storage keys:
  `graveyard-shift.tasks.v1` and `graveyard-shift.lang.v1`.
- `app.js` is the only module that wires DOM events. Rendering flows one way:
  store → state derivation → render. No module reaches into another module's DOM.
- `i18n.js` exports `t(key)` and `setLang(lang)`; every render re-runs after a language
  switch so no stale strings survive a toggle.
- Time updates run on a single 30-second interval in `app.js` that re-derives states and
  re-renders only if a state or countdown label changed.

## Data model (single source of truth)
```js
// Task
{
  id: string,            // crypto.randomUUID()
  title: string,         // required, trimmed, 1..120 chars
  notes: string,         // optional, may be ""
  deadline: string,      // ISO 8601, required
  createdAt: string,     // ISO 8601
  completedAt: string | null
}
```
A task is *defeated* iff `completedAt` is set; otherwise its state derives from
`deadline` vs now. There is no stored `status` field — status is always derived.

## Style conventions
- Theme tokens first: define palette (grave blacks/greens, bone white, blood red, pumpkin
  orange) and fonts as CSS custom properties; components consume tokens, never raw hex.
- Monster size/color/motion are driven by a `data-state` attribute on the card
  (`[data-state="critical"]`), styled in CSS — JS sets the attribute, CSS does the costume.
- Keep functions short and single-purpose; comment the *why* at state thresholds, not the
  obvious.
- No inline `style=` attributes and no inline event handlers in HTML. Ever.
