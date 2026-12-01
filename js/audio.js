// audio.js — WebAudio oscillator stings for defeat and rise events.
// No audio files. All sound is generated via the Web Audio API.
// Mute state persists to localStorage under STORAGE_KEY_MUTE.
// Volumes are intentionally low (0.08–0.12 gain).
//
// Rules (from steering/tech.md):
//   - No audio files — oscillator-based only.
//   - Sound requires a user gesture before AudioContext can run (browser policy).
//   - This module handles that by creating the context lazily on first play attempt.

export const STORAGE_KEY_MUTE = 'graveyard-shift.mute.v1';

// ── INTERNAL STATE ───────────────────────────────────────────────────────────

/** @type {AudioContext|null} */
let _ctx = null;

/** Lazily create the AudioContext so it isn't blocked before a user gesture. */
function _getCtx() {
  if (!_ctx) {
    try {
      _ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (_e) {
      // Web Audio not supported — degrade silently.
      return null;
    }
  }
  // Resume if suspended (browser auto-suspend after inactivity).
  if (_ctx.state === 'suspended') {
    _ctx.resume().catch(() => {});
  }
  return _ctx;
}

// ── MUTE PERSISTENCE ─────────────────────────────────────────────────────────

/**
 * Read the persisted mute preference.
 * Default: unmuted (false) — sound plays on first visit until muted.
 * @returns {boolean}
 */
export function isMuted() {
  try {
    return localStorage.getItem(STORAGE_KEY_MUTE) === 'true';
  } catch (_e) {
    return false;
  }
}

/**
 * Toggle mute, persist the new state, and return the new mute value.
 * @returns {boolean} true if now muted
 */
export function toggleMute() {
  const next = !isMuted();
  try {
    localStorage.setItem(STORAGE_KEY_MUTE, String(next));
  } catch (_e) {
    // Can't persist — toggle is in-memory only for the session.
  }
  return next;
}

// ── SOUND GENERATORS ─────────────────────────────────────────────────────────

/**
 * Play the defeat sting: a short descending chord that resolves downward —
 * "monster collapses". Three oscillators, 0.4 s total.
 *
 * Frequency arc: 440 Hz → 220 Hz, with a minor third at 523 Hz decaying fast.
 */
export function playDefeat() {
  if (isMuted()) return;
  const ctx = _getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Low thud — descending sine
  _sting(ctx, 'sine',     440, 220, now,        0.40, 0.10);
  // Minor third decay — triangle
  _sting(ctx, 'triangle', 523, 260, now + 0.02, 0.25, 0.08);
  // Sub rumble — sine an octave down
  _sting(ctx, 'sine',     220, 110, now + 0.05, 0.35, 0.07);
}

/**
 * Play the rise sting: an unsettling ascending glide — "something stirs in
 * the grave". Two oscillators with a semitone dissonance, 0.5 s total.
 */
export function playRise() {
  if (isMuted()) return;
  const ctx = _getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Main ascending glide — sawtooth
  _sting(ctx, 'sawtooth', 110, 220, now,        0.50, 0.09);
  // Dissonant upper voice — sawtooth, semitone above end pitch
  _sting(ctx, 'sawtooth', 116, 233, now + 0.05, 0.45, 0.06);
  // High shimmer — sine
  _sting(ctx, 'sine',     880, 1047, now + 0.10, 0.30, 0.05);
}

// ── INTERNAL HELPERS ─────────────────────────────────────────────────────────

/**
 * Create a single oscillator with a linear frequency glide and an exponential
 * gain envelope, then disconnect cleanly when done.
 *
 * @param {AudioContext} ctx
 * @param {OscillatorType} type
 * @param {number} freqStart  - Hz at attack
 * @param {number} freqEnd    - Hz at release
 * @param {number} startTime  - AudioContext time to begin
 * @param {number} duration   - Seconds
 * @param {number} peakGain   - Peak amplitude (keep ≤ 0.15 for low volume)
 */
function _sting(ctx, type, freqStart, freqEnd, startTime, duration, peakGain) {
  try {
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    osc.frequency.linearRampToValueAtTime(freqEnd, startTime + duration);

    // Attack/decay envelope: ramp up quickly, decay to silence.
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);

    // Disconnect after the note ends to avoid memory leaks.
    osc.addEventListener('ended', () => {
      osc.disconnect();
      gain.disconnect();
    });
  } catch (_e) {
    // Audio scheduling failure — degrade silently.
  }
}
