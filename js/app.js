// app.js — entry point: DOM wiring, view switching, tick loop
// This is the ONLY module that wires DOM events.
// Data flow: store → state derivation (monsters.js) → render.
// Stub — full implementation in Task 6.

import { initLang, setLang, getLang, t, onLangChange } from './i18n.js';
import { list } from './store.js';

// Boot sequence: runs once when the module is first loaded.
(function boot() {
  // 1. Restore language before first render (no flash).
  initLang();

  // 2. Apply i18n to static HTML attributes rendered by the browser.
  _applyStaticI18n();

  // 3. Register the re-render callback for language switches.
  onLangChange(() => {
    _applyStaticI18n();
    // Full re-render will be wired in Task 6.
  });

  // 4. Wire the language toggle button.
  const btnLang = document.getElementById('btn-lang');
  if (btnLang) {
    btnLang.addEventListener('click', () => {
      const next = getLang() === 'en' ? 'id' : 'en';
      setLang(next);
      btnLang.textContent = t('lang.toggle');
    });
    btnLang.textContent = t('lang.toggle');
  }

  // 5. Wire view switch buttons.
  document.getElementById('btn-view-list')?.addEventListener('click', () =>
    _switchView('list')
  );
  document.getElementById('btn-view-graveyard')?.addEventListener('click', () =>
    _switchView('graveyard')
  );

  // 6. Placeholder: load tasks and render (Task 6).
  void list();
})();

/**
 * Switch between the 'list' view and the 'graveyard' view.
 * Toggles `hidden` on sections; does not reset the form.
 * @param {'list'|'graveyard'} view
 */
function _switchView(view) {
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

/**
 * Walk the DOM and set textContent / placeholder on elements with
 * data-i18n / data-i18n-placeholder attributes.
 * i18n.js's setLang() calls _applyI18nAttributes() internally for the full
 * DOM walk; this function is used for the initial boot pass.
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
}
