// Player-facing text of the shell, from data/locale/pt.json (single source).
// The keys the shell uses are extracted into shell-texts.js by
// scripts/shell-locale.mjs (build.sh runs it; contracts.mjs keeps it honest),
// so the page reads the locale synchronously, with no fetch and no flash of
// empty labels beyond the module load itself.
import { TEXTS } from './shell-texts.js?v=4f41149';

/** @param {string} key @returns {string} */
export function text(key) {
  return TEXTS[key] ?? 'missing locale key';
}

/** Player template with named placeholders, same convention as the Rust locale. */
/** @param {string} key @param {Record<string, string | number>} values @returns {string} */
export function template(key, values) {
  let out = text(key);
  for (const [name, value] of Object.entries(values)) out = out.replaceAll(`{${name}}`, String(value));
  return out;
}

/**
 * Fills index.html from the locale: `data-locale` is the text content,
 * `data-locale-aria` the aria-label and `data-locale-title` the title.
 * The attributes come off after applying, so they never leak into the
 * button dataset the page sends to the Rust side.
 */
export function applyShellLocale(root = document) {
  for (const el of /** @type {NodeListOf<HTMLElement>} */ (root.querySelectorAll('[data-locale]'))) {
    el.textContent = text(el.dataset.locale);
    el.removeAttribute('data-locale');
  }
  for (const el of /** @type {NodeListOf<HTMLElement>} */ (root.querySelectorAll('[data-locale-aria]'))) {
    el.setAttribute('aria-label', text(el.dataset.localeAria));
    el.removeAttribute('data-locale-aria');
  }
  for (const el of /** @type {NodeListOf<HTMLElement>} */ (root.querySelectorAll('[data-locale-title]'))) {
    el.setAttribute('title', text(el.dataset.localeTitle));
    el.removeAttribute('data-locale-title');
  }
}
