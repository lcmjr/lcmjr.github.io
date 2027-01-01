// Memory of the city in the shell: photo without HUD (low PNG of the map) and
// before/after (photo previous guardada, comparada side the side).
import { text } from './locale.js?v=e738c89';

const KEY_BEFORE = 'game-of-cities-photo-before';

function capture() {
  const map = /** @type {HTMLCanvasElement} */ (document.getElementById('map'));
  const vehicles = /** @type {HTMLCanvasElement | null} */ (document.getElementById('vehicles'));
  const out = document.createElement('canvas');
  out.width = map.width; out.height = map.height;
  const ctx = out.getContext('2d');
  ctx.drawImage(map, 0, 0);
  if (vehicles) ctx.drawImage(vehicles, 0, 0, out.width, out.height);
  return out;
}

export function cityPhoto() {
  const wasWithout = document.body.classList.contains('without-hud');
  document.body.classList.add('without-hud');
  requestAnimationFrame(() => {
    const canvas = capture();
    const url = canvas.toDataURL('image/png');
    try {
      const before = localStorage.getItem(KEY_BEFORE);
      if (!before) localStorage.setItem(KEY_BEFORE, url);
      else localStorage.setItem(KEY_BEFORE, before);
      localStorage.setItem('game-of-cities-photo-after', url);
    } catch { /* foto ainda baixa */ }
    const link = document.createElement('a');
    link.href = url;
    link.download = text('shell.photo.file_name');
    link.click();
    if (!wasWithout) document.body.classList.remove('without-hud');
  });
}

export function cityPhotoCompare() {
  let before = null, after = null;
  try {
    before = localStorage.getItem(KEY_BEFORE);
    after = localStorage.getItem('game-of-cities-photo-after');
  } catch { /* sem foto guardada */ }
  const old = document.getElementById('photo-compare');
  if (old) { old.remove(); return; }
  const box = document.createElement('div');
  box.id = 'photo-compare';
  box.style.cssText = 'position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.85);display:flex;gap:8px;align-items:center;justify-content:center;padding:12px';
  box.innerHTML = before && after
    ? `<figure style="flex:1;margin:0;color:#fff;text-align:center"><img src="${before}" style="width:100%"><figcaption>${text('shell.photo.before')}</figcaption></figure>
       <figure style="flex:1;margin:0;color:#fff;text-align:center"><img src="${after}" style="width:100%"><figcaption>${text('shell.photo.after')}</figcaption></figure>`
    : `<p style="color:#fff">${text('shell.photo.hint')}</p>`;
  box.addEventListener('click', () => box.remove());
  document.body.appendChild(box);
}
