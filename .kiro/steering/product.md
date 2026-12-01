# Product Overview — Graveyard Shift

## What it is
Graveyard Shift is a haunted deadline tracker built for the Kiroween 2026 hackathon
(Costume Contest category). It turns task deadlines into monsters: every task is a monster
whose health is the time left until its deadline. The closer the deadline, the bigger,
redder, and more agitated the monster gets. Finishing a task defeats its monster. Missing a
deadline makes the monster "rise" from the grave.

## The problem it solves
Plain deadline lists are easy to ignore. Graveyard Shift makes time pressure visible and
emotional: a deadline you can *see growing teeth* is harder to forget than a grey row in a
table. It is a costume for a real productivity tool — the Halloween theme is the interface,
not a skin over it.

## Target users
- Students and solo builders juggling many small deadlines (assignments, submissions,
  hackathon cut-offs).
- Anyone who finds normal to-do apps too easy to ignore.

## Core experience
1. Add a task with a title and a deadline. A calm little monster appears.
2. As the deadline approaches, the monster grows and reddens:
   calm → growing → critical.
3. Complete the task in time and the monster is defeated — it collapses into a tombstone.
4. Let the deadline pass and the monster rises: it breaks out in the Graveyard view,
   undead and glitching, until you complete it (defeat it late) or delete it (banish it).

## Key features (MVP)
- Task CRUD with deadlines (title, optional notes, deadline date/time).
- Monster state derived purely from time-to-deadline — no manual status fields.
- Defeat-on-complete with a tombstone animation.
- Graveyard view listing risen (overdue) and defeated tasks.
- English / Bahasa Indonesia language toggle (English is the default and primary).
- Local persistence in the browser (localStorage) — no account, no server.

## Non-goals (explicitly out of scope for the MVP)
- No accounts, sync, sharing, notifications, or backend of any kind.
- No calendar integrations, subtasks, tags, or recurring tasks.
- No mobile app — a responsive web page is enough.

## Success criteria for the hackathon
- A judge can open the live URL, add a task due in one hour, and immediately see a critical
  monster; add one due next week and see a calm one; complete one and watch it fall.
- First-run demo data shows every monster state without the judge touching anything.
- The whole UI is in costume: graveyard palette, horror display font, tombstones, fog —
  the theme is the product's identity (this is the Costume Contest).
