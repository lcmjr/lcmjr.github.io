// Procedural fallback for lot sprites, drawn at the native proportion of the
// footprint (#239): canonical zone sprites are 152 px per lot side, so a 2x1
// lot paints in a 304x152 rect, never a stretched or tiled 1x1. Dedicated PNG
// art for the 72 names lands in #241; until then the image atlas overlays the
// existing 1x1 zone art and these painters cover every other size (and every
// size in procedural mode). Office/hotel keep their 160-cell drawings (#243).

function garage(ctx, x, y, w, h) {
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
}

function pool(ctx, x, y, w, h) {
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(x + 2, y + 2, w - 6, 3);
}

function awning(ctx, x, y, w, color1, color2) {
  for (let i = 0; i < w; i += 8) {
    ctx.fillStyle = (i / 8) % 2 === 0 ? color1 : color2;
    ctx.fillRect(x + i, y, Math.min(8, w - i), 8);
  }
}

function parking(ctx, x, y, n) {
  ctx.fillStyle = '#475569';
  ctx.fillRect(x, y, n * 16 + 4, 14);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= n; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 2 + i * 16, y + 2);
    ctx.lineTo(x + 2 + i * 16, y + 12);
    ctx.stroke();
  }
}

function acCap(ctx, x, y) {
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x, y, 14, 10);
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(x + 7, y + 5, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function door(ctx, x, y, color = '#7c4a2d') {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 10, 16);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 7, y + 7, 2, 2);
}

function waterTank(ctx, x, y) {
  ctx.fillStyle = 'rgba(10,16,22,0.28)';
  ctx.beginPath(); ctx.ellipse(x + 3, y + 6, 11, 7.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(x - 10, y - 2, 20, 8);
  ctx.beginPath(); ctx.ellipse(x, y + 6, 10, 5, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#0284c7';
  ctx.beginPath(); ctx.ellipse(x, y - 2, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath(); ctx.ellipse(x, y - 3.5, 7.5, 4, 0, 0, Math.PI * 2); ctx.fill();
}

function antenna(ctx, x, y) {
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 18);
  ctx.moveTo(x - 7, y - 14);
  ctx.lineTo(x + 7, y - 14);
  ctx.moveTo(x - 5, y - 8);
  ctx.lineTo(x + 5, y - 8);
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(x, y - 19, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function shopWindow(ctx, x, y, w) {
  ctx.fillStyle = '#164e63';
  ctx.fillRect(x, y, w, 18);
  ctx.fillStyle = 'rgba(186,230,253,0.85)';
  for (let i = 4; i < w - 8; i += 16) ctx.fillRect(x + i, y + 3, 10, 12);
}

function chimney(ctx, x, y, h) {
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(x, y - h, 12, h);
  ctx.fillStyle = '#f8fafc';
  for (let i = 6; i < h - 8; i += 14) ctx.fillRect(x, y - h + i, 12, 6);
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x - 1, y - h, 14, 4);
}

function silo(ctx, cx, cy, r, color = '#d6d3d1') {
  ctx.fillStyle = 'rgba(10, 16, 22, 0.25)';
  ctx.beginPath(); ctx.ellipse(cx + 6, cy + 6, r, r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath(); ctx.arc(cx - r * 0.25, cy - r * 0.25, r * 0.35, 0, Math.PI * 2); ctx.fill();
}

/** Ground of the lot, filling the native rect with a small margin. */
function ground(ctx, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

const FAMILIES = {
  res_low: { ground: '#639649' },
  res_med: { ground: '#718f57' },
  res_high: { ground: '#828e98' },
  com_low: { ground: '#9ca3af' },
  com_high: { ground: '#7e8b98' },
  ind: { ground: '#665e4e' },
};

/** One house inside a sub-rect; level grows the extrusion and the extras. */
function house(ctx, { box25d, roofTwoWaters, tree }, x, y, w, h, level, variant) {
  const palettes = [
    { wall: '#f5efe2', shadow: '#d8ceb8', cap: '#b95c3f', roof: ['#c96848', '#8f3f26'] },
    { wall: '#e0ecde', shadow: '#bdd2b9', cap: '#3e6d88', roof: ['#4f85a3', '#2e556b'] },
    { wall: '#f8e6c8', shadow: '#dbbf93', cap: '#a65038', roof: ['#bd5c40', '#853924'] },
  ];
  const p = palettes[variant % palettes.length];
  const lift = 20 + level * 6;
  const bw = w * 0.62;
  const bd = h * 0.42;
  const bx = x + (w - bw) / 2;
  const by = y + h * 0.16 + lift;
  box25d(ctx, bx, by, bw, bd, lift, { wall: p.wall, shadow: p.shadow, cap: p.cap, windows: 3 });
  roofTwoWaters(ctx, bx, by, bw, bd, lift, p.roof[0], p.roof[1]);
  door(ctx, bx + bw / 2 - 5, by + bd - 16);
  if (level >= 2) garage(ctx, x + w - 36, y + h - 34, 28, 22);
  if (level >= 3) waterTank(ctx, bx + bw - 12, by - lift + 8);
  tree(ctx, x + 24, y + h - 30, 14);
}

/** Slab/tower block; family picks palette and footprint share. */
function block(ctx, { box25d, tree }, family, level, w, h) {
  const styles = {
    res_med: { wall: '#e6dfd3', shadow: '#c4baa8', cap: '#8e624d', share: 0.78, lift: 30 + level * 10 },
    res_high: { wall: '#cbd5e1', shadow: '#94a3b8', cap: '#4d7c0f', share: 0.62, lift: 44 + level * 14 },
    com_high: { wall: '#38bdf8', shadow: '#0284c7', cap: '#0369a1', share: 0.7, lift: 42 + level * 13, bands: true },
  };
  const s = styles[family];
  const bw = w * s.share;
  const bd = Math.min(h * 0.44, 120);
  const bx = (w - bw) / 2;
  const by = Math.max(8, h * 0.1) + s.lift;
  box25d(ctx, bx, by, bw, bd, s.lift, {
    wall: s.wall, shadow: s.shadow, cap: s.cap,
    windows: Math.max(3, Math.round(bw / 26)), bands: s.bands,
    colorWindow: family === 'com_high' ? '#e0f2fe' : '#fef08a',
  });
  acCap(ctx, bx + 14, by - s.lift + 8);
  if (level >= 2) waterTank(ctx, bx + bw - 20, by - s.lift + 12);
  if (level >= 3) antenna(ctx, bx + bw - 14, by - s.lift + 20);
  tree(ctx, 22, h - 26, 12);
  if (w > 152) tree(ctx, w - 22, h - 26, 12);
}

function shop(ctx, { box25d }, level, w, h) {
  const lift = 20 + level * 7;
  const bw = w * 0.8;
  const bd = Math.min(h * 0.42, 110);
  const bx = (w - bw) / 2;
  const by = Math.max(8, h * 0.12) + lift;
  box25d(ctx, bx, by, bw, bd, lift, {
    wall: '#f1f5f9', shadow: '#cbd5e1', cap: '#64748b',
    windows: Math.max(3, Math.round(bw / 28)),
  });
  awning(ctx, bx + 2, by + bd - lift + lift - 26, bw - 4, '#dc2626', '#ffffff');
  shopWindow(ctx, bx + 8, by + bd - 20, bw - 16);
  if (level >= 2) {
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(bx + bw * 0.2, by - lift + 6, bw * 0.6, 12);
  }
  parking(ctx, bx, h - 22, Math.max(3, Math.floor(bw / 18)));
}

function factory(ctx, { box25d }, level, w, h) {
  const lift = 24 + level * 9;
  const bw = w * 0.74;
  const bd = Math.min(h * 0.46, 130);
  const bx = w * 0.06;
  const by = Math.max(10, h * 0.12) + lift;
  box25d(ctx, bx, by, bw, bd, lift, {
    wall: '#94a3b8', shadow: '#64748b', cap: '#7c8794',
    windows: Math.max(3, Math.round(bw / 28)), colorWindow: '#cbd5e1',
  });
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 3; i++) ctx.fillRect(bx + 6, by - lift + 8 + i * (bd / 3.2), bw - 12, 5);
  chimney(ctx, bx + bw - 8, by + bd - 6, 40 + level * 12);
  if (level >= 2) silo(ctx, w - 30, h - 42, 16);
  if (level >= 3) silo(ctx, w - 30, h - 86, 14, '#e7e5e4');
  ctx.fillStyle = '#475569';
  ctx.fillRect(bx + 8, h - 24, Math.min(64, bw * 0.4), 12);
}

function paintZone(helpers, family, level, w, h) {
  return (ctx) => {
    ground(ctx, w, h, FAMILIES[family].ground);
    if (family === 'res_low') {
      // One house per lot cell of width/depth, composed in the native rect.
      const cols = w > 152 ? 2 : 1;
      const rows = h > 152 ? 2 : 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          house(ctx, helpers, c * (w / cols), r * (h / rows), w / cols, h / rows, level, r * cols + c + level);
        }
      }
      if (cols === 2 && rows === 2 && level >= 2) pool(ctx, w / 2 - 16, h - 40, 32, 22);
    } else if (family === 'com_low') {
      shop(ctx, helpers, level, w, h);
    } else if (family === 'ind') {
      factory(ctx, helpers, level, w, h);
    } else {
      block(ctx, helpers, family, level, w, h);
    }
  };
}

export function drawingsLots(helpers) {
  const { box25d, tree } = helpers;
  const drawings = {};
  // Canonical zone sprites (#239): 6 families x 3 levels x 4 sizes. The entry
  // carries its footprint in lot cells; sprites.js packs a native rect.
  for (const family of Object.keys(FAMILIES)) {
    for (let level = 1; level <= 3; level++) {
      for (const [size, tilesX, tilesY] of /** @type {[string, number, number][]} */ ([['1x1', 1, 1], ['2x1', 2, 1], ['1x2', 1, 2], ['2x2', 2, 2]])) {
        drawings[`${family}_l${level}_${size}`] = {
          tiles: [tilesX, tilesY],
          paint: paintZone(helpers, family, level, tilesX * 152, tilesY * 152),
        };
      }
    }
  }
  // Specialized zones (#243): dedicated piece per footprint size, painted
  // in the native rect like the canonical families. Lean set: one piece
  // per size, no per-level variants (Luiz's call in #243).
  const specialized = {
    office: (ctx, w, h) => {
      ground(ctx, w, h, '#788490');
      const bw = w * 0.62; const bd = Math.min(h * 0.42, 110);
      const bx = (w - bw) / 2; const by = Math.max(8, h * 0.12) + 64;
      box25d(ctx, bx, by, bw, bd, 64, { wall: '#0ea5e9', shadow: '#0369a1', cap: '#38bdf8', windows: Math.max(4, Math.round(bw / 24)), bands: true, colorWindow: '#e0f2fe' });
      parking(ctx, bx, h - 22, Math.max(3, Math.floor(bw / 18)));
      tree(ctx, 20, h - 30, 12);
      if (w > 152) tree(ctx, w - 20, h - 30, 12);
    },
    hotel: (ctx, w, h) => {
      ground(ctx, w, h, '#8b95a0');
      const bw = w * 0.6; const bd = Math.min(h * 0.42, 110);
      const bx = w * 0.08; const by = Math.max(8, h * 0.12) + 58;
      box25d(ctx, bx, by, bw, bd, 58, { wall: '#7c3aed', shadow: '#5b21b6', cap: '#a78bfa', windows: Math.max(4, Math.round(bw / 24)), colorWindow: '#fde047' });
      ctx.fillStyle = '#eab308';
      ctx.fillRect(bx + bw * 0.3, by + bd - 6, bw * 0.4, 10);
      pool(ctx, w - 52, h * 0.3, 36, 24);
      tree(ctx, 20, h - 26, 11);
      if (h > 152) pool(ctx, w - 52, h * 0.62, 36, 24);
    },
    preservation: (ctx, w, h) => {
      ground(ctx, w, h, '#3d6338');
      const spots = [[0.22, 0.3], [0.55, 0.2], [0.82, 0.38], [0.35, 0.62], [0.7, 0.75], [0.18, 0.85], [0.88, 0.85]];
      for (const [fx, fy] of spots) tree(ctx, w * fx, h * fy, 17);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.ellipse(w * 0.55, h * 0.48, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
    },
  };
  for (const [family, paint] of Object.entries(specialized)) {
    for (const [size, tilesX, tilesY] of /** @type {[string, number, number][]} */ ([['1x1', 1, 1], ['2x1', 2, 1], ['1x2', 1, 2], ['2x2', 2, 2]])) {
      drawings[`${family}_${size}`] = {
        tiles: [tilesX, tilesY],
        paint: (ctx) => paint(ctx, tilesX * 152, tilesY * 152),
      };
    }
  }
  return drawings;
}
