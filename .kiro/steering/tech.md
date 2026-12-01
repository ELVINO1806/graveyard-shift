# Technology Stack — Graveyard Shift

## Chosen stack
- **Vanilla HTML5 + CSS3 + JavaScript (ES2022 modules). Zero dependencies, zero build step.**
- One static site: `index.html`, `css/styles.css`, and ES modules under `js/`.
- Persistence: browser `localStorage` only.
- Fonts: Google Fonts CDN ("Creepster" for display, "Inter" or system sans for body) with
  system-font fallbacks if the CDN is unreachable.
- Hosting: **GitHub Pages**, served from the same public GitHub repo that holds this
  `.kiro/` folder.
- License: MIT (`LICENSE` file at repo root so GitHub detects it in the About section).

## Why this stack (reasoning)
1. **Deadline risk dominates everything.** Submission closes 5 Dec 2026, 05:00 WIB, and the
   build cap is 2 days. A framework + bundler adds install time, config surface, and failure
   modes we cannot afford. Vanilla JS has nothing to install and nothing to break.
2. **The app is small and state-light.** One list, one derived state machine, one storage
   key. React/Vue would be ceremony without payoff at this size.
3. **Hosting is free and instant.** GitHub Pages publishes the repo as-is; the repo URL and
   the live app URL come from the same place, and judges get a functional URL with zero
   extra accounts or deploy pipelines.
4. **Kiro generates plain files fast and verifiably.** Every artifact Kiro produces is a
   readable file in the repo; there is no generated bundle hiding what was built. The
   `.kiro/` folder, the spec trail, and the code all inspect cleanly — good for the
   "Technological Implementation" judging criterion.
5. **Runs anywhere.** Any static host, any modern browser, `file://` in a pinch. No server
   means no cold starts during judging.

## Hard constraints (do not violate)
- **No build step, no package manager, no framework, no external JS libraries.** If a
  solution seems to need a dependency, solve it in plain JS/CSS instead.
- **No backend, no network calls** other than the Google Fonts stylesheet. All data stays in
  the visitor's browser.
- Monsters are rendered with **inline SVG + CSS** (shape, scale, color, animation driven by
  state). No image files, no canvas engine, no sprite sheets.
- Sound, if added at all, is a tiny WebAudio oscillator sting generated in code. No audio
  files.
- All user-facing strings go through the i18n dictionary (`js/i18n.js`). Never hard-code
  display text in HTML or JS.
- Dates are stored as ISO 8601 strings; display formatting uses `Intl.DateTimeFormat` with
  the active locale (`en-US` / `id-ID`).
- The app must work with JavaScript modules loaded directly by the browser
  (`<script type="module">`) — no transpilation assumptions.

## Quality bar
- Every JS file must pass `node --check` (a PostFileSave hook enforces this during the
  build).
- The monster state derivation must be a pure function of `(deadline, now)` so it is
  testable and predictable; rendering reads state, never computes it.
