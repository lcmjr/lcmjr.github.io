// Notice of top as notification: icon with point when arrives text
// new, click opens the message, click in icon closes of return.
// Clicar in text open keeps the action of notice (Rust), as before.
import { template } from './locale.js?v=e738c89';

const BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';

/** @param {() => void} toClickText */
export function connectNotice(toClickText) {
  const notice = document.getElementById('notice');
  if (!notice) return;
  let textCurrent = '';

  const dress = () => {
    const text = notice.querySelector('.notice-text')?.textContent ?? notice.textContent.trim();
    if (!text || text === textCurrent && notice.querySelector('.notice-icon')) return;
    const isNew = text !== textCurrent;
    textCurrent = text;
    notice.innerHTML = `<span class="notice-icon">${BELL}</span><span class="notice-text"></span>`;
    notice.querySelector('.notice-text').textContent = text;
    if (isNew) {
      // Luiz's decision: a new notice opens on arrival.
      notice.classList.add('open');
      notice.classList.remove('new');
    }
    notice.setAttribute('aria-expanded', String(notice.classList.contains('open')));
    notice.setAttribute('aria-label', template('shell.notice.aria', { text }));
  };

  new MutationObserver(dress).observe(notice, { childList: true, characterData: true, subtree: true });
  dress();

  notice.addEventListener('click', (ev) => {
    if (!notice.classList.contains('open')) {
      notice.classList.add('open');
      notice.classList.remove('new');
      notice.setAttribute('aria-expanded', 'true');
      return;
    }
    if (/** @type {Element} */ (ev.target).closest('.notice-icon')) {
      notice.classList.remove('open');
      notice.setAttribute('aria-expanded', 'false');
      return;
    }
    toClickText();
  });
}
