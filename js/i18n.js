// i18n.js — EN/ID dictionary, t(), setLang(), formatDate(), relativeLabel()
// Rules (from .kiro/steering/i18n.md):
//   - Every user-facing string lives here. No display text in HTML or other JS.
//   - Two locales: 'en' (default) and 'id'. Every key must exist in both.
//   - Keys: dot-namespaced, lowercase (e.g. app.title, form.addButton).
//   - Parameterised strings use {name} placeholders — never string concatenation.
//   - Relative time amounts are composed from unit keys (time.hour, time.hours, …).
//   - Dates: Intl.DateTimeFormat with active locale ('en-US' / 'id-ID').
//   - Language persists to localStorage under graveyard-shift.lang.v1.
//   - Applied on load before first render (no flash of wrong language).

// ── DICTIONARY ───────────────────────────────────────────────────────────────

/** @type {Record<'en'|'id', Record<string, string>>} */
const DICT = {
  en: {
    // App chrome
    'app.title':           'Graveyard Shift',
    'app.tagline':         'Track your deadlines before they rise.',

    // Navigation
    'nav.living':          'Living Tasks',
    'nav.graveyard':       'Graveyard',

    // Language toggle — label shows the *other* language to switch to
    'lang.toggle':         'ID',
    'lang.current':        'EN',

    // Form
    'form.heading':            'Summon a New Task',
    'form.labelTitle':         'Task title',
    'form.placeholderTitle':   'e.g. Finish the project before midnight…',
    'form.labelDeadline':      'Deadline',
    'form.labelNotes':         'Notes',
    'form.optional':           '(optional)',
    'form.placeholderNotes':   'Extra details…',
    'form.addButton':          '+ Summon Monster',
    'form.saveButton':         'Save Changes',
    'form.cancelButton':       'Cancel',
    'form.errorTitle':         'Title is required (up to 120 characters).',
    'form.errorDeadline':      'A valid deadline is required.',

    // Monster states (shown to users — not raw literals)
    'state.calm':     'Calm',
    'state.growing':  'Growing',
    'state.critical': 'Critical',
    'state.risen':    'Risen',
    'state.defeated': 'Defeated',

    // State flavour lines (shown in state chip tooltip or card subtitle)
    'state.calm.flavour':     'Sleeping soundly.',
    'state.growing.flavour':  'Getting restless…',
    'state.critical.flavour': 'Nearly awake!',
    'state.risen.flavour':    'It has risen. Too late.',
    'state.defeated.flavour': 'Slain. Rest in pieces.',

    // Countdown / time labels
    'time.dueIn':       'Due in {amount}',
    'time.overdueBy':   'Overdue by {amount}',
    'time.dueNow':      'Due now!',
    'time.completedOn': 'Completed {date}',

    // Time units (for composing relative labels)
    'time.minute':  '{n} minute',
    'time.minutes': '{n} minutes',
    'time.hour':    '{n} hour',
    'time.hours':   '{n} hours',
    'time.day':     '{n} day',
    'time.days':    '{n} days',

    // Deadline display label
    'time.deadline': 'Deadline: {date}',

    // Actions
    'action.complete': 'Defeat it!',
    'action.edit':     'Edit',
    'action.delete':   'Banish',
    'action.deleteConfirm': 'Banish this monster forever?',

    // List section
    'list.empty': 'No monsters yet. Add a task to wake the dead.',

    // Graveyard section
    'graveyard.heading':       'The Graveyard',
    'graveyard.risen':         'Risen',
    'graveyard.defeated':      'Defeated',
    'graveyard.risenEmpty':    'No restless dead. For now.',
    'graveyard.defeatedEmpty': 'No tombstones yet. Complete a task to claim victory.',

    // Footer
    'footer.builtWith': 'Built with',
    'footer.halloween': '🎃 Halloween spirit',
  },

  id: {
    // App chrome
    'app.title':   'Graveyard Shift',
    'app.tagline': 'Pantau tenggat waktumu sebelum mereka bangkit.',

    // Navigation
    'nav.living':    'Tugas Aktif',
    'nav.graveyard': 'Pemakaman',

    // Language toggle
    'lang.toggle':  'EN',
    'lang.current': 'ID',

    // Form
    'form.heading':          'Panggil Tugas Baru',
    'form.labelTitle':       'Judul tugas',
    'form.placeholderTitle': 'mis. Selesaikan proyek sebelum tengah malam…',
    'form.labelDeadline':    'Tenggat waktu',
    'form.labelNotes':       'Catatan',
    'form.optional':         '(opsional)',
    'form.placeholderNotes': 'Detail tambahan…',
    'form.addButton':        '+ Panggil Monster',
    'form.saveButton':       'Simpan Perubahan',
    'form.cancelButton':     'Batal',
    'form.errorTitle':       'Judul wajib diisi (maksimal 120 karakter).',
    'form.errorDeadline':    'Tenggat waktu yang valid wajib diisi.',

    // Monster states
    'state.calm':     'Tenang',
    'state.growing':  'Membesar',
    'state.critical': 'Kritis',
    'state.risen':    'Bangkit',
    'state.defeated': 'Kalah',

    // State flavour lines
    'state.calm.flavour':     'Masih tidur nyenyak.',
    'state.growing.flavour':  'Mulai gelisah…',
    'state.critical.flavour': 'Hampir bangun!',
    'state.risen.flavour':    'Sudah bangkit. Terlambat.',
    'state.defeated.flavour': 'Dikalahkan. Istirahat tenang.',

    // Countdown / time labels
    'time.dueIn':       'Sisa {amount}',
    'time.overdueBy':   'Lewat {amount}',
    'time.dueNow':      'Tenggat sekarang!',
    'time.completedOn': 'Selesai {date}',

    // Time units
    'time.minute':  '{n} menit',
    'time.minutes': '{n} menit',
    'time.hour':    '{n} jam',
    'time.hours':   '{n} jam',
    'time.day':     '{n} hari',
    'time.days':    '{n} hari',

    // Deadline display label
    'time.deadline': 'Tenggat: {date}',

    // Actions
    'action.complete':      'Kalahkan!',
    'action.edit':          'Edit',
    'action.delete':        'Usir',
    'action.deleteConfirm': 'Usir monster ini selamanya?',

    // List section
    'list.empty': 'Belum ada monster. Tambahkan tugas untuk membangunkan arwah.',

    // Graveyard section
    'graveyard.heading':       'Pemakaman',
    'graveyard.risen':         'Bangkit',
    'graveyard.defeated':      'Dikalahkan',
    'graveyard.risenEmpty':    'Tidak ada arwah gelisah. Untuk saat ini.',
    'graveyard.defeatedEmpty': 'Belum ada nisan. Selesaikan tugas untuk meraih kemenangan.',

    // Footer
    'footer.builtWith': 'Dibuat dengan',
    'footer.halloween': '🎃 semangat Halloween',
  },
};

// ── INTERNAL STATE ───────────────────────────────────────────────────────────

const STORAGE_KEY = 'graveyard-shift.lang.v1';
const SUPPORTED = /** @type {const} */ (['en', 'id']);

/** @type {'en'|'id'} */
let _lang = 'en';

/** Callback registered by app.js to trigger a full re-render on language switch. */
let _onLangChange = /** @type {Function|null} */ (null);

// ── PUBLIC API ───────────────────────────────────────────────────────────────

/**
 * Return the currently active language code.
 * @returns {'en'|'id'}
 */
export function getLang() {
  return _lang;
}

/**
 * Translate a dictionary key, optionally substituting {placeholder} values.
 * Falls back to the key itself if the string is missing (a bug, but safe at runtime).
 *
 * @param {string} key - Dot-namespaced dictionary key.
 * @param {Record<string, string|number>} [params] - Placeholder values.
 * @returns {string}
 */
export function t(key, params) {
  const str = DICT[_lang][key] ?? DICT['en'][key] ?? key;
  if (!params) return str;
  return str.replace(/\{(\w+)\}/g, (_, name) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : `{${name}}`
  );
}

/**
 * Switch the active language, persist the choice, update <html lang>, and
 * trigger a full re-render via the callback registered by app.js.
 *
 * @param {'en'|'id'} lang
 */
export function setLang(lang) {
  if (!SUPPORTED.includes(lang)) return;
  _lang = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch (_e) {
    // Private-mode or storage full — continue in-memory.
  }
  document.documentElement.lang = lang === 'en' ? 'en' : 'id';
  _applyI18nAttributes();
  if (typeof _onLangChange === 'function') _onLangChange(lang);
}

/**
 * Register the app's re-render callback. Called once during boot by app.js.
 * @param {Function} cb
 */
export function onLangChange(cb) {
  _onLangChange = cb;
}

/**
 * Load the persisted language preference before first render.
 * Falls back to 'en' if the value is absent or unrecognised.
 */
export function initLang() {
  let saved = 'en';
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw && SUPPORTED.includes(/** @type {any} */ (raw))) {
      saved = /** @type {'en'|'id'} */ (raw);
    }
  } catch (_e) {
    // Can't read storage — use default.
  }
  _lang = /** @type {'en'|'id'} */ (saved);
  document.documentElement.lang = _lang === 'en' ? 'en' : 'id';
}

/**
 * Format an ISO 8601 date string for display using the active locale.
 *
 * @param {string} iso
 * @returns {string}
 */
export function formatDate(iso) {
  const locale = _lang === 'en' ? 'en-US' : 'id-ID';
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch (_e) {
    return iso;
  }
}

/**
 * Compose a relative countdown label for a task against `now`.
 * Returns one of:
 *   - t('time.dueIn',    { amount })  — deadline in the future
 *   - t('time.overdueBy',{ amount })  — deadline in the past, task incomplete
 *   - t('time.dueNow')                — within 60 s either side
 *   - t('time.completedOn', { date }) — task already has completedAt
 *
 * @param {{ deadline: string, completedAt: string|null }} task
 * @param {Date} now
 * @returns {string}
 */
export function relativeLabel(task, now) {
  if (task.completedAt) {
    return t('time.completedOn', { date: formatDate(task.completedAt) });
  }

  const deadlineMs = new Date(task.deadline).getTime();
  const nowMs      = now.getTime();
  const diffMs     = deadlineMs - nowMs;   // positive = future, negative = past
  const absMs      = Math.abs(diffMs);

  // Within 60 seconds either side → "due now"
  if (absMs < 60_000) return t('time.dueNow');

  const amount = _formatAmount(absMs);
  const key    = diffMs > 0 ? 'time.dueIn' : 'time.overdueBy';
  return t(key, { amount });
}

// ── HELPERS ──────────────────────────────────────────────────────────────────

/**
 * Convert a millisecond duration to a human-readable amount string using
 * the active locale's time-unit keys.
 *
 * @param {number} ms - Positive milliseconds.
 * @returns {string}
 */
function _formatAmount(ms) {
  const totalMinutes = Math.floor(ms / 60_000);
  const totalHours   = Math.floor(ms / 3_600_000);
  const totalDays    = Math.floor(ms / 86_400_000);

  if (totalDays >= 1) {
    const key = totalDays === 1 ? 'time.day' : 'time.days';
    return t(key, { n: totalDays });
  }
  if (totalHours >= 1) {
    const key = totalHours === 1 ? 'time.hour' : 'time.hours';
    return t(key, { n: totalHours });
  }
  const key = totalMinutes === 1 ? 'time.minute' : 'time.minutes';
  return t(key, { n: totalMinutes });
}

/**
 * Walk the DOM and update every element with a data-i18n or
 * data-i18n-placeholder attribute to the current locale.
 * Called by setLang() so static HTML elements stay in sync.
 */
function _applyI18nAttributes() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) /** @type {HTMLInputElement|HTMLTextAreaElement} */ (el).placeholder = t(key);
  });
  // Keep <title> in sync
  document.title = t('app.title');
}
