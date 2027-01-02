// Leaf procedural of sprites 2.5D ilustrados (zero dependencies externas).
// Classic sprites paint in one cell of 160 × 160 px; canonical lot sprites (#239)
// paint in native-proportion rects (152 px per lot side). Projection oblique.
import { drawingsLots } from './sprites-lots.js?v=dc65166';
import { drawingsServices } from './sprites-services.js?v=dc65166';
import { drawingsServiceOptions } from './sprites-service-options.js?v=dc65166';
import { drawingsEnvironment } from './sprites-environment.js?v=dc65166';
import { drawingsTransport } from './sprites-transport.js?v=dc65166';
import { drawingsHousing } from './sprites-housing.js?v=dc65166';
import { drawingsLegacy } from './sprites-legacy.js?v=dc65166';
import { drawingsVehicles } from './sprites-vehicles.js?v=dc65166';
import { colorOfTheme, detailOfTheme, themeValid, THEME_STANDARD } from './themes.js?v=dc65166';
import { MAQUETE_ANCHORS } from './maquete-anchors.js?v=dc65166';
import { MAQUETE_DRAWINGS, MAQUETE_ALIASES, packMaquete } from './sprites-maquete.js?v=dc65166';

let themeCurrent = THEME_STANDARD;
const color = (c) => colorOfTheme(c, themeCurrent);

const CELL = 160;
const PAD = 4;

/** Box 2.5D: shadow projetada SE (sun NW), fachada front with windows and roof/top. */
function box25d(ctx, x, y, w, d, h, { wall, shadow, cap, edge = '#1e242b', windows = 0, colorWindow = '#fef08a', bands = false }) {
  ctx.fillStyle = 'rgba(10, 16, 22, 0.28)';
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x + w + h * 0.45, y + h * 0.35);
  ctx.lineTo(x + w + h * 0.45, y + d + h * 0.35);
  ctx.lineTo(x + h * 0.45, y + d + h * 0.35);
  ctx.lineTo(x, y + d);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = color(wall);
  ctx.fillRect(x, y + d - h, w, h);
  ctx.fillStyle = color(shadow);
  ctx.fillRect(x + w * 0.65, y + d - h, w * 0.35, h);

  if (windows > 0 && h >= 14) {
    const lines = Math.max(1, Math.floor((h - 6) / 10));
    const cols = Math.max(2, windows);
    const jw = Math.max(3, (w - 10) / cols - 4);
    for (let r = 0; r < lines; r++) {
      const jy = y + d - h + 4 + r * ((h - 8) / lines);
      if (bands) {
        ctx.fillStyle = color(colorWindow);
        ctx.fillRect(x + 4, jy, w - 8, 4);
      } else {
        for (let c = 0; c < cols; c++) {
          const jx = x + 5 + c * ((w - 10) / cols);
          ctx.fillStyle = ((r * 2 + c) % 3 === 0) ? color('rgba(190,220,245,0.8)') : color(colorWindow);
          ctx.fillRect(jx, jy, jw, 5);
        }
      }
    }
  }

  ctx.fillStyle = color(cap);
  ctx.fillRect(x, y - h, w, d);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(x, y - h, w, 3);
  ctx.fillRect(x, y - h, 3, d);
  if (w >= 48 && d >= 32) {
    // Laje habitada: floor internal, parapeto and equipment, in time of
    // rectangle chapado. Posicoes derivadas of size, without random.
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.fillRect(x + 6, y - h + 6, w - 12, d - 12);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 5, y - h + 5, w - 10, d - 10);
    const ac = (ax, ay) => {
      ctx.fillStyle = 'rgba(226,232,240,0.92)';
      ctx.fillRect(ax, ay, 14, 10);
      ctx.strokeStyle = 'rgba(71,85,105,0.8)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(ax, ay, 14, 10);
      ctx.beginPath(); ctx.arc(ax + 7, ay + 5, 3.2, 0, Math.PI * 2); ctx.stroke();
    };
    if (w >= 72) ac(x + w - 24, y - h + 10);
    if (w >= 96 && d >= 44) ac(x + 10, y - h + d - 20);
    if (w >= 104 && d >= 52) {
      // Box d'water of verdade: cilindro with tampa, over the slab.
      const cx = x + 18, cy = y - h + 16;
      ctx.fillStyle = 'rgba(10,16,22,0.25)';
      ctx.beginPath(); ctx.ellipse(cx + 3, cy + 5, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = color('#0284c7');
      ctx.beginPath(); ctx.ellipse(cx, cy, 10, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = color('#38bdf8');
      ctx.beginPath(); ctx.ellipse(cx, cy - 2, 8, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Acento of theme stuck the edge of slab, not carimbado in cell.
  const acento = { neon: '#ff40c8', construtivista: '#c1271d', paper: 'rgba(255,252,244,0.95)', modernista: 'rgba(176,84,44,0.9)', maquete: 'rgba(0,0,0,0)' }[themeCurrent];
  ctx.fillStyle = acento;
  ctx.fillRect(x, y - h + d - 3, w, 3);

  if (h >= 22 && w >= 44) {
    ctx.fillStyle = 'rgba(30,20,16,0.55)';
    ctx.fillRect(x + w / 2 - 5, y + d - 13, 10, 13);
  }
  ctx.strokeStyle = color(edge);
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x, y - h, w, d);
  ctx.strokeRect(x, y + d - h, w, h);
}

/** Roof sloped two waters over one treasury 2.5D. */
function roofTwoWaters(ctx, x, y, w, d, h, colorClara, colorEscura) {
  const ty = y - h;
  const pico = ty - 14;
  ctx.fillStyle = color(colorClara);
  ctx.beginPath();
  ctx.moveTo(x - 3, ty + d * 0.52);
  ctx.lineTo(x + w / 2, pico);
  ctx.lineTo(x + w + 3, ty + d * 0.52);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = color(colorEscura);
  ctx.beginPath();
  ctx.moveTo(x - 3, ty + d * 0.52);
  ctx.lineTo(x + w + 3, ty + d * 0.52);
  ctx.lineTo(x + w + 3, ty + d + 2);
  ctx.lineTo(x - 3, ty + d + 2);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(30,20,16,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 3, ty + d * 0.52);
  ctx.lineTo(x + w + 3, ty + d * 0.52);
  ctx.stroke();
}

/** Tree frondosa 2.5D with shadow SE and layers of copa. */
function tree(ctx, cx, cy, r, paleta = ['#24522a', '#357338', '#529b47']) {
  ctx.fillStyle = 'rgba(8, 16, 10, 0.30)';
  ctx.beginPath();
  ctx.ellipse(cx + r * 0.38, cy + r * 0.42, r * 0.95, r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5c4028';
  ctx.fillRect(cx - r * 0.16, cy + r * 0.15, r * 0.32, r * 0.55);

  ctx.fillStyle = color(paleta[0]);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color(paleta[1]);
  ctx.beginPath();
  ctx.arc(cx - r * 0.16, cy - r * 0.18, r * 0.78, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color(paleta[2]);
  ctx.beginPath();
  ctx.arc(cx - r * 0.28, cy - r * 0.32, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
}

/** Yard / sidewalk arredondada under the building. */
function baseLand(ctx, colorBase, edge = 'rgba(0,0,0,0.16)') {
  ctx.fillStyle = color(colorBase);
  ctx.beginPath();
  ctx.roundRect(10, 44, 140, 106, 12);
  ctx.fill();
  ctx.strokeStyle = color(edge);
  ctx.lineWidth = 2;
  ctx.stroke();
}

const DRAWINGS = {
  tree_0(ctx) {
    tree(ctx, 76, 86, 36);
    tree(ctx, 108, 104, 22, ['#2b5c30', '#3f8041', '#60ab52']);
  },
  tree_1(ctx) {
    for (const [x, y, r] of [[66, 98, 28], [100, 92, 24], [82, 72, 30]]) {
      tree(ctx, x, y, r, ['#1d4528', '#2a6136', '#3e7f48']);
    }
  },
  tree_2(ctx) {
    tree(ctx, 80, 88, 34, ['#4b6b29', '#709638', '#9ec24e']);
    tree(ctx, 54, 108, 18, ['#8a4b2a', '#b86838', '#e08e48']);
  },

  tree_3(ctx) {
    // Pinheiro of up: aneis concentricos of copa, as at other trees.
    tree(ctx, 80, 92, 40, ['#173d24', '#1f5230', '#2c6b3e']);
    ctx.strokeStyle = 'rgba(23,61,36,0.65)';
    ctx.lineWidth = 3;
    for (const r of [30, 21, 12]) {
      ctx.beginPath(); ctx.arc(80, 92, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#5c4028';
    ctx.beginPath(); ctx.arc(80, 92, 4, 0, Math.PI * 2); ctx.fill();
  },
  tree_4(ctx) {
    // Palmeira of up: leque radial of sheets the leave of center.
    ctx.fillStyle = 'rgba(8, 16, 10, 0.30)';
    ctx.beginPath(); ctx.ellipse(88, 102, 38, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3e8f4a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3;
      ctx.beginPath();
      ctx.moveTo(80, 92);
      ctx.quadraticCurveTo(80 + Math.cos(a) * 26, 92 + Math.sin(a) * 22 - 4,
        80 + Math.cos(a) * 44, 92 + Math.sin(a) * 36 + 6);
      ctx.stroke();
    }
    ctx.fillStyle = '#6d4c2a';
    ctx.beginPath(); ctx.arc(80, 92, 7, 0, Math.PI * 2); ctx.fill();
  },
  arbusto_0(ctx) {
    tree(ctx, 62, 104, 20, ['#2b5c30', '#3f8041', '#60ab52']);
    tree(ctx, 100, 112, 16, ['#356b2e', '#4c8a3e', '#74b657']);
    ctx.fillStyle = '#f9a8d4';
    for (const [x, y] of [[54, 96], [72, 106], [96, 104], [108, 116]]) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  pole_0(ctx) {
    // Poste of up: base, braco and lamp hot (acesa the night in shader).
    ctx.fillStyle = 'rgba(8, 16, 10, 0.25)';
    ctx.beginPath(); ctx.ellipse(86, 102, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(62, 96); ctx.lineTo(100, 84); ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(62, 96, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(254, 215, 120, 0.35)';
    ctx.beginPath(); ctx.arc(104, 82, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.arc(104, 82, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(104, 82, 8, 0, Math.PI * 2); ctx.stroke();
  },
  ...drawingsLots({ box25d, roofTwoWaters, tree, baseLand }),
  ...drawingsServices({ box25d, roofTwoWaters, tree, baseLand }),
  ...drawingsServiceOptions({ box25d, tree, baseLand }),
  ...drawingsEnvironment({ box25d, tree, baseLand }),
  ...drawingsTransport({ box25d, tree, baseLand }),
  ...drawingsHousing({ box25d, tree, baseLand }),
  ...drawingsLegacy({ box25d, tree, baseLand }),
  ...drawingsVehicles(),
};

/** Art size in px of one registry entry: a plain painter is the classic
    160 cell (152 art + pad); a {tiles, paint} entry is a native-proportion
    lot sprite, 152 px per lot side (#239). */
function artSize(entry, name, theme) {
  // Maquete anchored pieces pack at their tight-crop size (anchor w/h
  // in cells, 152 px per cell), larger than the footprint.
  if (theme === 'maquete' && name && MAQUETE_ANCHORS[name]) {
    const [, , w, h] = MAQUETE_ANCHORS[name];
    return [Math.round(w * 152), Math.round(h * 152)];
  }
  return entry.tiles ? [entry.tiles[0] * 152, entry.tiles[1] * 152] : [CELL - PAD * 2, CELL - PAD * 2];
}

/** Native coordinate size a painter draws in. */
function nativeSize(entry) {
  return entry.tiles ? [entry.tiles[0] * 152, entry.tiles[1] * 152] : [CELL, CELL];
}

// Classic painters draw in 160-cell coordinates (art window 4..156); lot
// painters draw in art coordinates (0..152 per side). The caller translates
// to the slot origin; this adds the pad only for lot painters.
function paintEntry(ctx, entry, size) {
  // Scale the procedural painter into the art rect (identity for the
  // classic sizes; the maquete anchor rect is larger than the footprint
  // and this is only the load-failure fallback under the image art).
  const [nw, nh] = nativeSize(entry);
  const [w, h] = size ?? artSize(entry);
  ctx.save();
  ctx.translate(PAD, PAD);
  ctx.scale(w / nw, h / nh);
  if (entry.tiles) entry.paint(ctx);
  else {
    ctx.translate(-PAD, -PAD);
    entry(ctx);
  }
  ctx.restore();
}

/** Draws one sprite only, at the origin of ctx, clipped to its art rect.
    Returns false if the name not exists (who calls uses the reserva). */
export function paintSprite(ctx, name, theme = THEME_STANDARD) {
  themeCurrent = themeValid(theme);
  const resolved = themeCurrent === 'maquete' ? (MAQUETE_ALIASES[name] ?? name) : name;
  const entry = DRAWINGS[resolved] ?? (themeCurrent === 'maquete' ? MAQUETE_DRAWINGS[resolved] : undefined);
  if (!entry) return false;
  // Fit the piece (maquete pieces are taller than the footprint) into
  // the classic card cell without stretching it.
  const [aw, ah] = artSize(entry, resolved, themeCurrent);
  const scale = Math.min(152 / aw, 152 / ah);
  const w = aw * scale;
  const h = ah * scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(PAD, PAD, 152, 152);
  ctx.clip();
  ctx.translate(PAD + (152 - w) / 2, PAD + 152 - h);
  ctx.scale(scale, scale);
  ctx.translate(-PAD, -PAD);
  paintEntry(ctx, entry, [aw, ah]);
  detailOfTheme(ctx, resolved, themeCurrent);
  ctx.restore();
  return true;
}

/**
 * Packs every sprite as a native rect (art + PAD on each side, so mipmaps
 * never bleed a neighbour) into the sheet region below `startY`, shelf by
 * shelf tallest-first, and returns the map name -> [u0, v0, u1, v1] of the
 * art rect. Throws when the sheet is too small: a silent overflow would be
 * a hole in the map.
 */
export function paintSprites(ctx, width, height, startY, theme = THEME_STANDARD) {
  themeCurrent = themeValid(theme);
  const maquete = themeCurrent === 'maquete';
  const registry = maquete ? { ...DRAWINGS, ...MAQUETE_DRAWINGS } : DRAWINGS;
  const entries = Object.entries(registry)
    .filter(([name]) => !(maquete && MAQUETE_ALIASES[name]))
    .map(([name, entry]) => ({ name, entry, size: artSize(entry, name, themeCurrent) }))
    .sort((a, b) => (maquete
      ? b.size[0] - a.size[0] || b.size[1] - a.size[1] || a.name.localeCompare(b.name)
      : b.size[1] - a.size[1] || b.size[0] - a.size[0] || a.name.localeCompare(b.name)));
  /** @type {Record<string, [number, number, number, number]>} */
  const sprites = {};
  // Maquete pieces are larger than their footprint, so the classic
  // shelf below `startY` overflows: pack with a skyline over the whole
  // sheet, reserving the glyph/icon region (left half above startY).
  // Widest-first + lowest placement fits the 4096x4096 sheet with the
  // alias sharing above; the older themes keep the shelf packing.
  const positions = maquete ? packMaquete(entries, width, height, startY, PAD) : null;
  let x = 0;
  let y = startY;
  let shelfHeight = 0;
  for (const { name, entry, size: [w, h] } of entries) {
    const slotW = w + PAD * 2;
    const slotH = h + PAD * 2;
    if (maquete) {
      [x, y] = positions.get(name);
    } else {
      if (x + slotW > width) {
        x = 0;
        y += shelfHeight;
        shelfHeight = 0;
      }
      if (y + slotH > height) {
        throw new Error(`sprite sheet ${width}x${height} too small at ${name} (y=${y})`);
      }
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + PAD, y + PAD, w, h);
    ctx.clip();
    ctx.translate(x, y);
    paintEntry(ctx, entry, [w, h]);
    detailOfTheme(ctx, name, themeCurrent);
    ctx.restore();
    sprites[name] = [(x + PAD) / width, (y + PAD) / height, (x + PAD + w) / width, (y + PAD + h) / height];
    if (!maquete) {
      x += slotW;
      shelfHeight = Math.max(shelfHeight, slotH);
    }
  }
  if (maquete) {
    for (const [alias, target] of Object.entries(MAQUETE_ALIASES)) {
      if (sprites[target]) sprites[alias] = sprites[target];
    }
  }
  return sprites;
}
