// monsters.js — pure state derivation + monster SVG rendering
// Architecture rule: monsterState() is pure — same inputs → same output.
// No DOM access and no localStorage access outside rendering functions.
// Exports: monsterState, monsterType, renderCard, renderTombstone, MS_72H, MS_24H

import { t, formatDate, relativeLabel } from './i18n.js';

// ── 4.1  STATE THRESHOLDS ────────────────────────────────────────────────────

/** More than this left → calm. */
export const MS_72H = 72 * 60 * 60 * 1000;
/** More than this but ≤ 72 h → growing; ≤ this but > 0 → critical. */
export const MS_24H = 24 * 60 * 60 * 1000;

/**
 * Derive the monster state from a task and the current time.
 * Pure: no side effects, no I/O.
 *
 * Rules (from requirements 3.1–3.5):
 *   completedAt set → 'defeated'    (overrides deadline check)
 *   deadline - now > 72 h          → 'calm'
 *   24 h < remaining ≤ 72 h        → 'growing'
 *   0  < remaining ≤ 24 h          → 'critical'
 *   remaining ≤ 0                  → 'risen'
 *
 * @param {{ deadline: string, completedAt: string|null }} task
 * @param {Date} now
 * @returns {'calm'|'growing'|'critical'|'risen'|'defeated'}
 */
export function monsterState(task, now) {
  // Completion always wins — state is 'defeated' regardless of deadline.
  if (task.completedAt !== null && task.completedAt !== undefined) {
    return 'defeated';
  }

  const remaining = new Date(task.deadline).getTime() - now.getTime();

  if (remaining > MS_72H) return 'calm';
  if (remaining > MS_24H) return 'growing';
  if (remaining > 0)      return 'critical';
  return 'risen'; // deadline has passed, task not completed
}

// ── 4.2  MONSTER TYPE HASH + SVG VARIANTS ───────────────────────────────────

/**
 * Deterministic monster type from task id: simple char-code sum mod 4.
 * Returns 0..3; the same id always returns the same variant.
 *
 * Variants: 0 = ghost, 1 = pumpkin-head, 2 = skeleton, 3 = bat
 *
 * @param {string} id
 * @returns {0|1|2|3}
 */
export function monsterType(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash + id.charCodeAt(i)) | 0; // keep it 32-bit signed
  }
  return /** @type {0|1|2|3} */ (Math.abs(hash) % 4);
}

/**
 * Build an inline SVG ghost monster.
 * Shape driven entirely by CSS via [data-state] on the ancestor card —
 * the SVG provides only the structural silhouette.
 *
 * @returns {string} SVG markup string
 */
function _svgGhost() {
  return `<svg class="monster-svg" viewBox="0 0 80 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <!-- body -->
  <path class="monster-body" d="M15,50 Q15,20 40,20 Q65,20 65,50 L65,80 Q55,70 50,80 Q45,70 40,80 Q35,70 30,80 Q25,70 20,80 Z"/>
  <!-- eyes -->
  <ellipse class="monster-eye" cx="30" cy="48" rx="6" ry="7"/>
  <ellipse class="monster-eye" cx="50" cy="48" rx="6" ry="7"/>
  <!-- pupils -->
  <ellipse class="monster-pupil" cx="31" cy="50" rx="3" ry="3.5"/>
  <ellipse class="monster-pupil" cx="51" cy="50" rx="3" ry="3.5"/>
</svg>`;
}

/**
 * Build an inline SVG pumpkin-head monster.
 * @returns {string} SVG markup string
 */
function _svgPumpkin() {
  return `<svg class="monster-svg" viewBox="0 0 80 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <!-- stem -->
  <rect class="monster-accent" x="37" y="8" width="6" height="12" rx="2"/>
  <!-- head -->
  <ellipse class="monster-body" cx="40" cy="55" rx="28" ry="30"/>
  <!-- ridges -->
  <path class="monster-accent" d="M25,30 Q20,55 25,78" stroke-width="2" fill="none"/>
  <path class="monster-accent" d="M55,30 Q60,55 55,78" stroke-width="2" fill="none"/>
  <!-- triangle eyes -->
  <polygon class="monster-eye" points="24,46 32,34 40,46"/>
  <polygon class="monster-eye" points="40,46 48,34 56,46"/>
  <!-- jagged mouth -->
  <path class="monster-eye" d="M22,65 L28,58 L34,65 L40,58 L46,65 L52,58 L58,65" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

/**
 * Build an inline SVG skeleton monster.
 * @returns {string} SVG markup string
 */
function _svgSkeleton() {
  return `<svg class="monster-svg" viewBox="0 0 80 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <!-- skull -->
  <ellipse class="monster-body" cx="40" cy="30" rx="22" ry="24"/>
  <!-- jaw -->
  <rect class="monster-body" x="27" y="48" width="26" height="12" rx="4"/>
  <!-- teeth -->
  <rect class="monster-accent" x="29" y="52" width="5" height="8" rx="1"/>
  <rect class="monster-accent" x="37" y="52" width="6" height="8" rx="1"/>
  <rect class="monster-accent" x="46" y="52" width="5" height="8" rx="1"/>
  <!-- eye sockets -->
  <ellipse class="monster-eye" cx="30" cy="28" rx="8" ry="8"/>
  <ellipse class="monster-eye" cx="50" cy="28" rx="8" ry="8"/>
  <!-- pupils -->
  <ellipse class="monster-pupil" cx="30" cy="28" rx="4" ry="4"/>
  <ellipse class="monster-pupil" cx="50" cy="28" rx="4" ry="4"/>
  <!-- ribcage -->
  <line class="monster-body" x1="40" y1="62" x2="40" y2="95" stroke-width="4" stroke-linecap="round"/>
  <path class="monster-body" d="M40,68 Q28,65 25,72 Q28,78 40,75" fill="none" stroke-width="3" stroke-linecap="round"/>
  <path class="monster-body" d="M40,68 Q52,65 55,72 Q52,78 40,75" fill="none" stroke-width="3" stroke-linecap="round"/>
  <path class="monster-body" d="M40,78 Q28,75 25,82 Q28,88 40,85" fill="none" stroke-width="3" stroke-linecap="round"/>
  <path class="monster-body" d="M40,78 Q52,75 55,82 Q52,88 40,85" fill="none" stroke-width="3" stroke-linecap="round"/>
</svg>`;
}

/**
 * Build an inline SVG bat monster.
 * @returns {string} SVG markup string
 */
function _svgBat() {
  return `<svg class="monster-svg" viewBox="0 0 80 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <!-- left wing -->
  <path class="monster-body" d="M40,55 Q30,35 10,25 Q5,45 15,55 Q22,55 30,60 Z"/>
  <!-- right wing -->
  <path class="monster-body" d="M40,55 Q50,35 70,25 Q75,45 65,55 Q58,55 50,60 Z"/>
  <!-- body -->
  <ellipse class="monster-body" cx="40" cy="62" rx="14" ry="12"/>
  <!-- ears -->
  <polygon class="monster-accent" points="30,38 25,22 36,34"/>
  <polygon class="monster-accent" points="50,38 55,22 44,34"/>
  <!-- eyes -->
  <ellipse class="monster-eye" cx="34" cy="58" rx="5" ry="5"/>
  <ellipse class="monster-eye" cx="46" cy="58" rx="5" ry="5"/>
  <!-- pupils -->
  <ellipse class="monster-pupil" cx="35" cy="59" rx="2.5" ry="2.5"/>
  <ellipse class="monster-pupil" cx="47" cy="59" rx="2.5" ry="2.5"/>
  <!-- fangs -->
  <polygon class="monster-accent" points="36,70 33,78 39,74"/>
  <polygon class="monster-accent" points="44,70 41,74 47,78"/>
</svg>`;
}

/** SVG factories indexed by monsterType(). */
const SVG_FACTORIES = [_svgGhost, _svgPumpkin, _svgSkeleton, _svgBat];

// ── 4.3  RENDER CARD ─────────────────────────────────────────────────────────

/**
 * Render a living or risen task as a monster card `<li>` element.
 *
 * The card carries:
 *   - data-state  → CSS drives scale, palette, animation per state
 *   - data-id     → delegated event handling in app.js
 *   - SVG monster body (variant stable per task id)
 *   - Title, locale-formatted deadline, relative countdown label
 *   - Translated state chip (text, so state is not colour-only)
 *   - Action buttons: complete / edit / delete (data-action + data-id)
 *     The complete action is omitted for defeated tasks (Req 5.4).
 *
 * @param {{ id: string, title: string, notes: string, deadline: string, completedAt: string|null }} task
 * @param {Date} now
 * @returns {HTMLElement}
 */
export function renderCard(task, now) {
  const state   = monsterState(task, now);
  const type    = monsterType(task.id);
  const svgHtml = SVG_FACTORIES[type]();

  const li = document.createElement('li');
  li.className  = 'monster-card';
  li.dataset.state = state;
  li.dataset.id    = task.id;

  // Complete button — omit for defeated tasks (Requirement 5.4).
  const completeBtn = state !== 'defeated'
    ? `<button class="btn btn--complete" data-action="complete" data-id="${task.id}">${t('action.complete')}</button>`
    : '';

  li.innerHTML = `
    <div class="monster-svg-wrapper" aria-hidden="true">
      ${svgHtml}
    </div>
    <div class="monster-info">
      <h3 class="monster-title">${_escHtml(task.title)}</h3>
      <p class="monster-deadline">${t('time.deadline', { date: formatDate(task.deadline) })}</p>
      <p class="monster-countdown">${relativeLabel(task, now)}</p>
      ${task.notes ? `<p class="monster-notes">${_escHtml(task.notes)}</p>` : ''}
    </div>
    <div class="monster-state-chip" data-state="${state}">${t(`state.${state}`)}</div>
    <div class="monster-actions">
      ${completeBtn}
      <button class="btn btn--edit"   data-action="edit"   data-id="${task.id}">${t('action.edit')}</button>
      <button class="btn btn--delete" data-action="delete" data-id="${task.id}">${t('action.delete')}</button>
    </div>
  `;

  return li;
}

// ── 4.4  RENDER TOMBSTONE ────────────────────────────────────────────────────

/**
 * Render a defeated task as a tombstone `<li>` element for the Graveyard view.
 * No complete action is offered (Requirement 5.4).
 * Delete is still available so the user can banish the entry.
 *
 * @param {{ id: string, title: string, notes: string, deadline: string, completedAt: string|null }} task
 * @returns {HTMLElement}
 */
export function renderTombstone(task) {
  const li = document.createElement('li');
  li.className     = 'tombstone-card';
  li.dataset.state = 'defeated';
  li.dataset.id    = task.id;

  const completedLabel = task.completedAt
    ? t('time.completedOn', { date: formatDate(task.completedAt) })
    : '';

  li.innerHTML = `
    <div class="tombstone-icon" aria-hidden="true">
      <svg class="tombstone-svg" viewBox="0 0 60 90" xmlns="http://www.w3.org/2000/svg" focusable="false">
        <!-- slab -->
        <rect class="tombstone-slab" x="5" y="5" width="50" height="65" rx="25"/>
        <!-- base -->
        <rect class="tombstone-base" x="0" y="68" width="60" height="12" rx="4"/>
        <!-- cross -->
        <line class="tombstone-cross" x1="30" y1="18" x2="30" y2="52" stroke-width="4" stroke-linecap="round"/>
        <line class="tombstone-cross" x1="17" y1="30" x2="43" y2="30" stroke-width="4" stroke-linecap="round"/>
        <!-- R.I.P text replaced by decorative lines to avoid font dependency -->
        <line class="tombstone-cross" x1="20" y1="44" x2="40" y2="44" stroke-width="2" stroke-linecap="round"/>
        <line class="tombstone-cross" x1="23" y1="50" x2="37" y2="50" stroke-width="2" stroke-linecap="round"/>
      </svg>
    </div>
    <div class="tombstone-info">
      <h3 class="tombstone-title">${_escHtml(task.title)}</h3>
      ${completedLabel ? `<p class="tombstone-completed">${completedLabel}</p>` : ''}
      <p class="tombstone-deadline">${t('time.deadline', { date: formatDate(task.deadline) })}</p>
      ${task.notes ? `<p class="tombstone-notes">${_escHtml(task.notes)}</p>` : ''}
    </div>
    <div class="tombstone-state-chip">${t('state.defeated')}</div>
    <div class="tombstone-actions">
      <button class="btn btn--delete" data-action="delete" data-id="${task.id}">${t('action.delete')}</button>
    </div>
  `;

  return li;
}

// ── HELPERS ──────────────────────────────────────────────────────────────────

/**
 * Escape a string for safe injection into innerHTML.
 * Prevents XSS from user-entered task titles / notes.
 *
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
