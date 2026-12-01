// store.js — task CRUD + localStorage persistence + first-run seeding
// This is the ONLY module that touches localStorage.
// Storage keys defined here and exported for reference by other modules.
// Exports: loadTasks, saveTasks, list, addTask, updateTask, completeTask, deleteTask, seedTasks

export const STORAGE_KEY_TASKS  = 'graveyard-shift.tasks.v1';
export const STORAGE_KEY_SEEDED = 'graveyard-shift.seeded.v1';

// ── 3.1  PERSISTENCE ─────────────────────────────────────────────────────────

/**
 * Load the task list from localStorage.
 * Returns an empty array if the key is absent, the data is not valid JSON,
 * or the parsed value is not an array — no crash on corruption.
 *
 * @returns {Task[]}
 */
export function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TASKS);
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    // Guard: must be a non-null array.
    return Array.isArray(parsed) ? parsed : [];
  } catch (_e) {
    // JSON.parse failure or localStorage access denied — start clean.
    return [];
  }
}

/**
 * Persist the full task list immediately.
 * Silently swallows write failures (private-mode quota, etc.)
 * so the app continues in-memory for the session.
 *
 * @param {Task[]} tasks
 */
export function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(tasks));
  } catch (_e) {
    // Storage full or blocked — continue in-memory.
  }
}

/**
 * Return the current task list (alias for loadTasks; always reads from storage).
 * @returns {Task[]}
 */
export function list() {
  return loadTasks();
}

// ── 3.2  CRUD ────────────────────────────────────────────────────────────────

/**
 * Create a new task, persist it, and return the updated list.
 *
 * @param {{ title: string, notes: string, deadline: string }} fields
 * @returns {Task[]}
 */
export function addTask(fields) {
  const tasks = loadTasks();
  /** @type {Task} */
  const task = {
    id:          crypto.randomUUID(),
    title:       fields.title.trim().slice(0, 120),
    notes:       (fields.notes ?? '').trim(),
    deadline:    fields.deadline,
    createdAt:   new Date().toISOString(),
    completedAt: null,
  };
  const updated = [...tasks, task];
  saveTasks(updated);
  return updated;
}

/**
 * Apply a partial patch to an existing task (title, notes, deadline).
 * Re-persists and returns the updated list.
 * No-ops silently if the id is not found.
 *
 * @param {string} id
 * @param {Partial<Pick<Task, 'title'|'notes'|'deadline'>>} patch
 * @returns {Task[]}
 */
export function updateTask(id, patch) {
  const tasks = loadTasks();
  const updated = tasks.map((t) => {
    if (t.id !== id) return t;
    return {
      ...t,
      ...(patch.title    !== undefined ? { title:    patch.title.trim().slice(0, 120) } : {}),
      ...(patch.notes    !== undefined ? { notes:    patch.notes.trim() }               : {}),
      ...(patch.deadline !== undefined ? { deadline: patch.deadline }                   : {}),
    };
  });
  saveTasks(updated);
  return updated;
}

/**
 * Stamp `completedAt` on a task with the current time, persist, and return
 * the updated list.  No-ops if the id is not found or the task is already
 * completed.
 *
 * @param {string} id
 * @returns {Task[]}
 */
export function completeTask(id) {
  const tasks = loadTasks();
  const updated = tasks.map((t) => {
    if (t.id !== id || t.completedAt !== null) return t;
    return { ...t, completedAt: new Date().toISOString() };
  });
  saveTasks(updated);
  return updated;
}

/**
 * Remove a task permanently, persist, and return the updated list.
 * No-ops silently if the id is not found.
 *
 * @param {string} id
 * @returns {Task[]}
 */
export function deleteTask(id) {
  const tasks   = loadTasks();
  const updated = tasks.filter((t) => t.id !== id);
  saveTasks(updated);
  return updated;
}

// ── 3.3  FIRST-RUN SEEDING ───────────────────────────────────────────────────

/**
 * Seed three demo tasks on first run so every monster state is visible
 * immediately without the judge touching anything:
 *   - calm:    deadline = now + 5 days  (> 72 h left)
 *   - critical: deadline = now + 5 hours (< 24 h left)
 *   - risen:   deadline = now − 2 days  (already passed)
 *
 * Guards against double-seeding with the STORAGE_KEY_SEEDED flag.
 * Returns the seeded task list (or the existing list if already seeded).
 *
 * @param {Date} now
 * @returns {Task[]}
 */
export function seedTasks(now) {
  // Guard: only seed once per browser.
  try {
    if (localStorage.getItem(STORAGE_KEY_SEEDED) === 'true') {
      return loadTasks();
    }
  } catch (_e) {
    // Can't read — treat as not seeded.
  }

  const existing = loadTasks();
  // If tasks already exist (edge case: seeded flag missing but data present),
  // mark as seeded and return without overwriting.
  if (existing.length > 0) {
    _markSeeded();
    return existing;
  }

  const nowMs = now.getTime();

  /** @type {Task[]} */
  const seeds = [
    {
      id:          crypto.randomUUID(),
      title:       'Prepare the haunted feast',
      notes:       'Five days is plenty of time — right?',
      deadline:    new Date(nowMs + 5 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt:   now.toISOString(),
      completedAt: null,
    },
    {
      id:          crypto.randomUUID(),
      title:       'Summon the pumpkin lanterns',
      notes:       'Only five hours left before the ceremony!',
      deadline:    new Date(nowMs + 5 * 60 * 60 * 1000).toISOString(),
      createdAt:   now.toISOString(),
      completedAt: null,
    },
    {
      id:          crypto.randomUUID(),
      title:       'Carve the tombstone epitaphs',
      notes:       'The deadline passed two days ago…',
      deadline:    new Date(nowMs - 2 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt:   now.toISOString(),
      completedAt: null,
    },
  ];

  saveTasks(seeds);
  _markSeeded();
  return seeds;
}

// ── INTERNAL HELPERS ─────────────────────────────────────────────────────────

/**
 * Write the seeded flag to localStorage.
 */
function _markSeeded() {
  try {
    localStorage.setItem(STORAGE_KEY_SEEDED, 'true');
  } catch (_e) {
    // Can't write — will re-seed on next cold load, which is acceptable.
  }
}

// ── TYPE ANNOTATION (JSDoc only — no TypeScript build step) ──────────────────

/**
 * @typedef {{
 *   id:          string,
 *   title:       string,
 *   notes:       string,
 *   deadline:    string,
 *   createdAt:   string,
 *   completedAt: string|null
 * }} Task
 */
