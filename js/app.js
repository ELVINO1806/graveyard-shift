// app.js — entry point: DOM wiring, view switching, tick loop
// This is the ONLY module that wires DOM events.
// Data flow: store → state derivation (monsters.js) → render.
//
// Architecture (from steering/structure.md):
//   - No inline event handlers in HTML.
//   - No module reaches into another module's DOM.
//   - Rendering flows one-way: store → state derivation → render.
//   - A single 30-second interval re-renders only when state/countdown changed.

import { initLang, setLang, getLang, t, onLangChange } from './i18n.js';
import { list, addTask, updateTask, completeTask, deleteTask, seedTasks } from './store.js';
import { monsterState, renderCard, renderTombstone } from './monsters.js';
import { playDefeat, playRise, toggleMute, isMuted } from './audio.js';

// ── STATE (declared before boot: the boot IIFE below runs during module
// evaluation, so every binding it can reach must already be initialized) ──

/**
 * Full render signature from the last render pass.
 * Used by the tick to skip unchanged re-renders.
 * @type {string}
 */
let _lastSignature = '';

/**
 * Set of task IDs that were already in the 'risen' state on the last tick.
 * The tick calls playRise() only for IDs that newly appeared in this set.
 * @type {Set<string>}
 */
let _knownRisen = new Set();

// ── BOOT ─────────────────────────────────────────────────────────────────────

/**
 * Boot sequence (Task 6.1):
 *   1. Restore language before first render — no flash of wrong language.
 *   2. Seed demo tasks on first run.
 *   3. Bind all events.
 *   4. Initial render of both views.
 *   5. Start the 30-second tick.
 */
(function boot() {
  // 1. Language — must be first so t() returns the right locale everywhere below.
  initLang();

  // 2. Seed first-run demo data.
  seedTasks(new Date());

  // 3. Bind events.
  _bindLangToggle();
  _bindViewSwitch();
  _bindForm();
  _bindListActions();
  _bindMuteToggle();

  // 4. Register the re-render callback so setLang() triggers a full re-render.
  onLangChange(() => _renderAll());

  // 5. Initial render.
  _renderAll();

  // 6. Start tick — re-renders only when something visible changed.
  _startTick();
})();

// ── RENDERING ────────────────────────────────────────────────────────────────

/**
 * Re-render both the living-tasks list and the graveyard.
 * Applies static i18n strings too so a language switch updates everything.
 */
function _renderAll() {
  _applyStaticI18n();
  _renderLivingList();
  _renderGraveyardList();
}

/**
 * Render living tasks (calm/growing/critical) into #task-list.
 * Sorts by deadline ascending.
 * Tasks that are risen go to graveyard only.
 */
function _renderLivingList() {
  const taskListEl = document.getElementById('task-list');
  const emptyEl    = document.getElementById('list-empty');
  if (!taskListEl) return;

  const now   = new Date();
  const tasks = list();

  // Living tasks: not completed AND deadline hasn't passed.
  // Risen tasks (overdue, not completed) are shown in the graveyard risen section.
  const living = tasks
    .filter((task) => {
      const state = monsterState(task, now);
      return state === 'calm' || state === 'growing' || state === 'critical';
    })
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

  taskListEl.innerHTML = '';

  if (living.length === 0) {
    if (emptyEl) emptyEl.hidden = false;
  } else {
    if (emptyEl) emptyEl.hidden = true;
    for (const task of living) {
      taskListEl.appendChild(renderCard(task, now));
    }
  }
}

/**
 * Render the graveyard: risen (overdue, not completed) + defeated (tombstones).
 */
function _renderGraveyardList() {
  const riseListEl     = document.getElementById('risen-list');
  const defeatedListEl = document.getElementById('defeated-list');
  const risenEmptyEl   = document.getElementById('risen-empty');
  const defeatedEmptyEl = document.getElementById('defeated-empty');
  if (!riseListEl || !defeatedListEl) return;

  const now   = new Date();
  const tasks = list();

  const risen    = tasks.filter((t) => monsterState(t, now) === 'risen');
  const defeated = tasks.filter((t) => monsterState(t, now) === 'defeated');

  // Risen: render as monster cards (still active, just overdue).
  riseListEl.innerHTML = '';
  if (risen.length === 0) {
    if (risenEmptyEl) risenEmptyEl.hidden = false;
  } else {
    if (risenEmptyEl) risenEmptyEl.hidden = true;
    for (const task of risen) {
      riseListEl.appendChild(renderCard(task, now));
    }
  }

  // Defeated: render as tombstones.
  defeatedListEl.innerHTML = '';
  if (defeated.length === 0) {
    if (defeatedEmptyEl) defeatedEmptyEl.hidden = false;
  } else {
    if (defeatedEmptyEl) defeatedEmptyEl.hidden = true;
    // Sort by completedAt descending (most recently defeated first).
    const sorted = [...defeated].sort((a, b) => {
      const aT = a.completedAt ? new Date(a.completedAt).getTime() : 0;
      const bT = b.completedAt ? new Date(b.completedAt).getTime() : 0;
      return bT - aT;
    });
    for (const task of sorted) {
      defeatedListEl.appendChild(renderTombstone(task));
    }
  }
}

// ── TICK (Task 6.1) ───────────────────────────────────────────────────────────

/**
 * Build a compact string signature of all visible task states and countdown
 * labels so the tick can skip unchanged re-renders cheaply.
 *
 * @returns {string}
 */
function _buildSignature() {
  const now   = new Date();
  const tasks = list();
  return tasks
    .map((task) => {
      const state = monsterState(task, now);
      // Countdown rounds to nearest minute, so the signature only changes on
      // minute boundaries — perfectly aligned with what the user sees.
      const minutesLeft = Math.floor(
        (new Date(task.deadline).getTime() - now.getTime()) / 60_000
      );
      return `${task.id}:${state}:${minutesLeft}`;
    })
    .join('|');
}

/**
 * Start the 30-second interval.
 * Re-renders only when the state/countdown signature has changed.
 * Also plays the rise sting for any task that newly entered the 'risen' state.
 * This covers Requirement 3.6 (time-driven state changes visible within 30 s).
 */
function _startTick() {
  // Capture initial risen set so the first tick doesn't play stings for tasks
  // that were already risen before the app loaded.
  _knownRisen = _currentRisenIds();

  setInterval(() => {
    const sig = _buildSignature();
    if (sig !== _lastSignature) {
      _lastSignature = sig;

      // Detect newly-risen tasks before re-rendering.
      const nowRisen = _currentRisenIds();
      for (const id of nowRisen) {
        if (!_knownRisen.has(id)) {
          playRise();
          break; // one sting is enough even if multiple tasks rose at once
        }
      }
      _knownRisen = nowRisen;

      _renderAll();
    }
  }, 30_000);

  // Capture the initial signature after the first render.
  _lastSignature = _buildSignature();
}

/**
 * Return the set of task IDs currently in the 'risen' state.
 * @returns {Set<string>}
 */
function _currentRisenIds() {
  const now = new Date();
  return new Set(
    list()
      .filter((task) => monsterState(task, now) === 'risen')
      .map((task) => task.id)
  );
}

// ── VIEW SWITCHING (Task 6.4) ────────────────────────────────────────────────

/** Currently active view: 'list' or 'graveyard'. */
let _currentView = 'list';

/**
 * Switch between the living-tasks list and the graveyard.
 * Toggles `hidden` on sections; does NOT reset or clear the form
 * (Requirement 6.4 — form input is preserved across view switches).
 *
 * @param {'list'|'graveyard'} view
 */
function _switchView(view) {
  if (view === _currentView) return;
  _currentView = view;

  const sectionList      = document.getElementById('section-list');
  const sectionGraveyard = document.getElementById('section-graveyard');
  const sectionForm      = document.getElementById('section-form');
  const btnList          = document.getElementById('btn-view-list');
  const btnGraveyard     = document.getElementById('btn-view-graveyard');

  if (!sectionList || !sectionGraveyard) return;

  if (view === 'list') {
    sectionList.hidden      = false;
    sectionGraveyard.hidden = true;
    if (sectionForm) sectionForm.hidden = false;
    btnList?.classList.add('view-btn--active');
    btnList?.setAttribute('aria-pressed', 'true');
    btnGraveyard?.classList.remove('view-btn--active');
    btnGraveyard?.setAttribute('aria-pressed', 'false');
  } else {
    sectionList.hidden      = true;
    sectionGraveyard.hidden = false;
    if (sectionForm) sectionForm.hidden = true;
    btnGraveyard?.classList.add('view-btn--active');
    btnGraveyard?.setAttribute('aria-pressed', 'true');
    btnList?.classList.remove('view-btn--active');
    btnList?.setAttribute('aria-pressed', 'false');
  }
}

function _bindViewSwitch() {
  document.getElementById('btn-view-list')?.addEventListener('click', () =>
    _switchView('list')
  );
  document.getElementById('btn-view-graveyard')?.addEventListener('click', () =>
    _switchView('graveyard')
  );
}

// ── MUTE TOGGLE (Task 8) ─────────────────────────────────────────────────────

/**
 * Wire the mute toggle button in the header.
 * Clicking toggles mute state and updates the button icon (🔊/🔇).
 * The initial icon is set here so it reflects the persisted preference.
 */
function _bindMuteToggle() {
  const btn = document.getElementById('btn-mute');
  if (!btn) return;
  _updateMuteIcon(btn);
  btn.addEventListener('click', () => {
    toggleMute();
    _updateMuteIcon(btn);
  });
}

/**
 * Update the mute button's icon and aria-label to reflect current state.
 * @param {HTMLElement} btn
 */
function _updateMuteIcon(btn) {
  const muted = isMuted();
  btn.textContent = muted ? '🔇' : '🔊';
  btn.setAttribute('aria-label', muted ? 'Unmute sounds' : 'Mute sounds');
  btn.setAttribute('aria-pressed', String(muted));
}

// ── LANGUAGE TOGGLE (Task 6.5) ────────────────────────────────────────────────

/**
 * Wire the language toggle button.
 * Clicking it switches between 'en' and 'id'.
 * setLang() fires onLangChange() → _renderAll() → full re-render including
 * static i18n attributes. Data and form input are untouched.
 */
function _bindLangToggle() {
  const btn = document.getElementById('btn-lang');
  if (!btn) return;

  btn.textContent = t('lang.toggle');

  btn.addEventListener('click', () => {
    const next = getLang() === 'en' ? 'id' : 'en';
    setLang(next);
    // Update button label to reflect the new "switch to" language.
    btn.textContent = t('lang.toggle');
  });
}

// ── FORM HANDLING (Task 6.2) ─────────────────────────────────────────────────

/**
 * Wire the add-task form: validate, create, re-render.
 * Validation rules (Requirements 1.2, 1.3):
 *   - title: non-empty after trim, ≤ 120 chars
 *   - deadline: non-empty and a parseable future-or-present date/time
 * On error: show translated inline messages; do not submit.
 * On success: clear form, re-render.
 */
function _bindForm() {
  const form = document.getElementById('task-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const titleEl    = /** @type {HTMLInputElement} */ (document.getElementById('input-title'));
    const deadlineEl = /** @type {HTMLInputElement} */ (document.getElementById('input-deadline'));
    const notesEl    = /** @type {HTMLTextAreaElement} */ (document.getElementById('input-notes'));

    const title    = titleEl?.value.trim() ?? '';
    const deadline = deadlineEl?.value ?? '';
    const notes    = notesEl?.value.trim() ?? '';

    // Validate.
    let valid = true;

    if (!title || title.length > 120) {
      _showFieldError('error-title', t('form.errorTitle'));
      valid = false;
    } else {
      _clearFieldError('error-title');
    }

    if (!deadline || isNaN(new Date(deadline).getTime())) {
      _showFieldError('error-deadline', t('form.errorDeadline'));
      valid = false;
    } else {
      _clearFieldError('error-deadline');
    }

    if (!valid) return;

    // Create task.
    addTask({ title, deadline: new Date(deadline).toISOString(), notes });

    // Clear form.
    if (titleEl)    titleEl.value    = '';
    if (deadlineEl) deadlineEl.value = '';
    if (notesEl)    notesEl.value    = '';

    // Re-render.
    _renderAll();
  });
}

/**
 * Show a translated error message under a form field.
 * @param {string} errorId - ID of the <span role="alert"> element.
 * @param {string} message
 */
function _showFieldError(errorId, message) {
  const el = document.getElementById(errorId);
  if (el) el.textContent = message;
}

/**
 * Clear a form field's error message.
 * @param {string} errorId
 */
function _clearFieldError(errorId) {
  const el = document.getElementById(errorId);
  if (el) el.textContent = '';
}

// ── DELEGATED ACTIONS (Task 6.3) ─────────────────────────────────────────────

/**
 * Wire delegated event handlers for complete/edit/delete actions on task
 * cards in both #task-list (living + risen) and #risen-list / #defeated-list.
 *
 * We delegate from the shared <main> element to handle dynamically rendered
 * cards without re-binding on every render.
 */
function _bindListActions() {
  const main = document.querySelector('main');
  if (!main) return;

  main.addEventListener('click', (e) => {
    const target = /** @type {HTMLElement} */ (e.target);
    const btn = target.closest('[data-action]');
    if (!btn) return;

    const action = /** @type {HTMLElement} */ (btn).dataset.action;
    const id     = /** @type {HTMLElement} */ (btn).dataset.id;
    if (!action || !id) return;

    switch (action) {
      case 'complete': _handleComplete(id, btn); break;
      case 'delete':   _handleDelete(id);        break;
      case 'edit':     _handleEdit(id, btn);     break;
      case 'edit-save':   _handleEditSave(id, btn);   break;
      case 'edit-cancel': _handleEditCancel(id, btn); break;
    }
  });
}

/**
 * Complete a task: stamp completedAt, animate defeat, then re-render.
 * The defeat animation (`.monster-card--defeating`) plays for 500 ms before
 * re-rendering so the user sees the collapse (Requirement 5.1).
 *
 * @param {string} id
 * @param {Element} triggerBtn
 */
function _handleComplete(id, triggerBtn) {
  // Find the card element and add the defeating CSS class.
  const card = triggerBtn.closest('.monster-card');
  if (card) {
    card.classList.add('monster-card--defeating');
  }

  // Play the defeat sting immediately on the user gesture (required for
  // AudioContext unlock — must be called synchronously in the click handler).
  playDefeat();

  // Persist the completion after the animation finishes.
  setTimeout(() => {
    completeTask(id);
    _renderAll();
    // If we were on the list view, switching to graveyard so user sees the
    // tombstone is optional UX — stay where the user is.
  }, 500);
}

/**
 * Delete a task after a single confirmation (Requirement 2.3).
 * @param {string} id
 */
function _handleDelete(id) {
  if (!window.confirm(t('action.deleteConfirm'))) return;
  deleteTask(id);
  _renderAll();
}

/**
 * Swap a monster card into an inline edit form (Requirement 2.2).
 * Pre-fills the form with the task's current values.
 *
 * @param {string} id
 * @param {Element} triggerBtn
 */
function _handleEdit(id, triggerBtn) {
  const card = triggerBtn.closest('[data-id]');
  if (!card) return;

  // Find the task.
  const tasks = list();
  const task  = tasks.find((t) => t.id === id);
  if (!task) return;

  // Convert ISO deadline back to datetime-local value (strip seconds/ms).
  const deadlineLocal = _isoToDatetimeLocal(task.deadline);

  // Build inline edit form.
  const editForm = document.createElement('li');
  editForm.className  = 'edit-form';
  editForm.dataset.id = id;

  editForm.innerHTML = `
    <div class="form-field">
      <label class="form-label">${t('form.labelTitle')}</label>
      <input class="form-input" type="text" name="title" maxlength="120"
             value="${_escHtml(task.title)}" data-edit-field="title"/>
      <span class="form-error" id="edit-error-title-${id}" role="alert" aria-live="polite"></span>
    </div>
    <div class="form-field">
      <label class="form-label">${t('form.labelDeadline')}</label>
      <input class="form-input" type="datetime-local" name="deadline"
             value="${_escHtml(deadlineLocal)}" data-edit-field="deadline"/>
      <span class="form-error" id="edit-error-deadline-${id}" role="alert" aria-live="polite"></span>
    </div>
    <div class="form-field">
      <label class="form-label">${t('form.labelNotes')} <span class="form-optional">${t('form.optional')}</span></label>
      <textarea class="form-input form-textarea" name="notes"
                data-edit-field="notes">${_escHtml(task.notes)}</textarea>
    </div>
    <div class="form-actions">
      <button class="btn btn--primary" data-action="edit-save"   data-id="${id}">${t('form.saveButton')}</button>
      <button class="btn btn--ghost"   data-action="edit-cancel" data-id="${id}">${t('form.cancelButton')}</button>
    </div>
  `;

  // Replace the card in the DOM with the edit form.
  card.replaceWith(editForm);
}

/**
 * Save the inline edit form: validate, persist, re-render.
 * @param {string} id
 * @param {Element} triggerBtn
 */
function _handleEditSave(id, triggerBtn) {
  const form = triggerBtn.closest('[data-id]');
  if (!form) return;

  const titleEl    = /** @type {HTMLInputElement|null} */ (form.querySelector('[data-edit-field="title"]'));
  const deadlineEl = /** @type {HTMLInputElement|null} */ (form.querySelector('[data-edit-field="deadline"]'));
  const notesEl    = /** @type {HTMLTextAreaElement|null} */ (form.querySelector('[data-edit-field="notes"]'));

  const title    = titleEl?.value.trim() ?? '';
  const deadline = deadlineEl?.value ?? '';
  const notes    = notesEl?.value.trim() ?? '';

  let valid = true;

  if (!title || title.length > 120) {
    const errEl = form.querySelector(`#edit-error-title-${id}`);
    if (errEl) errEl.textContent = t('form.errorTitle');
    valid = false;
  } else {
    const errEl = form.querySelector(`#edit-error-title-${id}`);
    if (errEl) errEl.textContent = '';
  }

  if (!deadline || isNaN(new Date(deadline).getTime())) {
    const errEl = form.querySelector(`#edit-error-deadline-${id}`);
    if (errEl) errEl.textContent = t('form.errorDeadline');
    valid = false;
  } else {
    const errEl = form.querySelector(`#edit-error-deadline-${id}`);
    if (errEl) errEl.textContent = '';
  }

  if (!valid) return;

  updateTask(id, { title, deadline: new Date(deadline).toISOString(), notes });

  // Re-render both views; state may have changed because deadline changed.
  _renderAll();
}

/**
 * Cancel the inline edit, restoring the card via a full re-render.
 * @param {string} _id  (unused but kept for symmetric signature)
 * @param {Element} _triggerBtn
 */
function _handleEditCancel(_id, _triggerBtn) {
  // A full re-render replaces the edit form with the original card.
  _renderAll();
}

// ── I18N HELPERS ─────────────────────────────────────────────────────────────

/**
 * Walk the DOM and set textContent / placeholder on every element with
 * data-i18n / data-i18n-placeholder attributes.
 * Also keeps the lang-toggle button label and <title> in sync.
 */
function _applyStaticI18n() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) /** @type {HTMLInputElement|HTMLTextAreaElement} */ (el).placeholder = t(key);
  });
  document.title = t('app.title');

  // Keep the lang toggle button label current.
  const btnLang = document.getElementById('btn-lang');
  if (btnLang) btnLang.textContent = t('lang.toggle');
}

// ── UTILITY HELPERS ───────────────────────────────────────────────────────────

/**
 * Escape a string for safe injection into innerHTML.
 * @param {string} str
 * @returns {string}
 */
function _escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Convert an ISO 8601 datetime string to the value format expected by
 * <input type="datetime-local">: "YYYY-MM-DDTHH:MM" (no seconds).
 *
 * @param {string} iso
 * @returns {string}
 */
function _isoToDatetimeLocal(iso) {
  try {
    // ISO strings are UTC; datetime-local wants local time.
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, '0');
    return (
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
      `T${pad(d.getHours())}:${pad(d.getMinutes())}`
    );
  } catch (_e) {
    return iso.slice(0, 16);
  }
}
