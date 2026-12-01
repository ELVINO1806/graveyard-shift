// monsters.js — pure state derivation + monster SVG rendering
// monsterState() is pure: same inputs → same output; no DOM/storage access.
// Exports: monsterState, monsterType, renderCard, renderTombstone

// State thresholds (milliseconds)
const MS_72H = 72 * 60 * 60 * 1000;
const MS_24H = 24 * 60 * 60 * 1000;

/**
 * Derive monster state from a task and the current time.
 * @param {object} task
 * @param {Date} now
 * @returns {'calm'|'growing'|'critical'|'risen'|'defeated'}
 */
export function monsterState(task, now) {
  // Stub — full implementation in Task 4
  void task; void now;
  return 'calm';
}

/**
 * Stable monster type derived from task id (hash mod 4).
 * 0 = ghost, 1 = pumpkin-head, 2 = skeleton, 3 = bat
 * @param {string} id
 * @returns {number} 0..3
 */
export function monsterType(id) {
  // Stub — full implementation in Task 4
  void id;
  return 0;
}

/**
 * Render a full monster card as an HTMLElement.
 * @param {object} task
 * @param {Date} now
 * @returns {HTMLElement}
 */
export function renderCard(task, now) {
  // Stub — full implementation in Task 4
  void task; void now;
  return document.createElement('li');
}

/**
 * Render a tombstone element for a defeated task.
 * @param {object} task
 * @returns {HTMLElement}
 */
export function renderTombstone(task) {
  // Stub — full implementation in Task 4
  void task;
  return document.createElement('li');
}

export { MS_72H, MS_24H };
