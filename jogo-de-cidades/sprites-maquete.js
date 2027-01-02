// Maquete Viva sprite registry pieces: ground/detail fallback painters,
// alias sharing and the skyline packer that fits the anchored pieces
// (larger than their footprint) into the 4096x4096 sheet.
import { MAQUETE_ANCHORS } from './maquete-anchors.js?v=dc65166';

// Maquete Viva ground/detail pieces: procedural fallback painters (the
// image atlas overlays the approved texture/detail PNGs at the same
// 152x152 rect). Only registered in the maquete theme, where the
// renderer asks for them; the older themes keep their own ground.
/** @type {Record<string, [string, string]>} */
const MAQUETE_EXTRA = {
  ground_grass: ['#58a447', '#4c9440'],
  ground_asphalt: ['#2e3440', '#262c36'],
  ground_plaza: ['#d8d0bc', '#c9c0a8'],
  ground_sidewalk: ['#e3ddcd', '#d2cab8'],
  ground_water: ['#2e7fb8', '#2a74a8'],
};
function paintGround(ctx, [base, speckle]) {
  ctx.fillStyle = base;
  ctx.fillRect(4, 4, 152, 152);
  ctx.fillStyle = speckle;
  for (let i = 0; i < 90; i++) {
    const x = 4 + ((i * 67) % 148);
    const y = 4 + ((i * 41) % 148);
    ctx.fillRect(x, y, 3, 3);
  }
}
export const MAQUETE_DRAWINGS = Object.fromEntries(
  Object.entries(MAQUETE_EXTRA).map(([name, colors]) => [name, (ctx) => paintGround(ctx, colors)]),
);
MAQUETE_DRAWINGS.detail_hedge = (ctx) => {
  ctx.fillStyle = 'rgba(8, 16, 10, 0.25)';
  ctx.beginPath(); ctx.ellipse(84, 96, 58, 20, 0, 0, Math.PI * 2); ctx.fill();
  for (const [x, y, r, c] of [[44, 82, 26, '#2b5c30'], [80, 74, 30, '#357338'], [116, 82, 26, '#2b5c30'], [80, 88, 26, '#529b47']]) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
};
MAQUETE_DRAWINGS.detail_bench = (ctx) => {
  ctx.fillStyle = 'rgba(8, 16, 10, 0.25)';
  ctx.beginPath(); ctx.ellipse(84, 104, 52, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(34, 66, 92, 12);
  ctx.fillRect(34, 84, 92, 12);
  ctx.fillStyle = '#5c4028';
  ctx.fillRect(42, 96, 8, 18);
  ctx.fillRect(110, 96, 8, 18);
};

// Maquete aliases: names whose approved piece is another sprite's piece
// (same art, same anchor). They share the target's atlas rect instead of
// packing a duplicate, which is what lets the anchored pieces fit the
// 4096x4096 sheet. Hatchbacks share the sedan art, as in the older
// themes' image atlas.
export const MAQUETE_ALIASES = {
  srv_HealthPost: 'srv_health',
  srv_FamilyHealth: 'srv_health',
  srv_police_post: 'srv_police',
  srv_PoliceStation: 'srv_police',
  srv_FirefightersPost: 'srv_firefighters',
  ...Object.fromEntries([0, 1, 2, 3, 4].flatMap((i) => /** @type {[string, string][]} */ ([
    [`veh_hatch_${i}`, `veh_sedan_${i}`],
    [`veh_hatch_${i}_n`, `veh_sedan_${i}_n`],
    [`veh_hatch_${i}_s`, `veh_sedan_${i}_s`],
  ]))),
};


/**
 * Skyline placement for the maquete sheet: reserves the glyph/icon
 * region (left half above `startY`) and places each slot at the lowest
 * available position. Entries must arrive widest-first. Returns a map
 * name -> [x, y] of the slot origin, or throws naming the piece that
 * does not fit.
 */
export function packMaquete(entries, width, height, startY, pad) {
  const skyline = [[0, width / 2, startY], [width / 2, width / 2, 0]];
  const positions = new Map();
  for (const { name, size: [w, h] } of entries) {
    const slotW = w + pad * 2;
    const slotH = h + pad * 2;
    let best = null;
    for (let i = 0; i < skyline.length; i++) {
      const x = skyline[i][0];
      if (x + slotW > width) continue;
      let y = 0;
      let acc = 0;
      for (let j = i; j < skyline.length && acc < slotW; j++) {
        y = Math.max(y, skyline[j][2]);
        acc += skyline[j][1];
      }
      if (acc < slotW) continue;
      if (!best || y < best[1] || (y === best[1] && x < best[0])) best = [x, y];
    }
    if (!best || best[1] + slotH > height) {
      throw new Error(`sprite sheet ${width}x${height} too small at ${name}`);
    }
    const [x, y] = best;
    positions.set(name, best);
    const out = [];
    for (const [sx, sw, sy] of skyline) {
      const ex = sx + sw;
      if (ex <= x || sx >= x + slotW) { out.push([sx, sw, sy]); continue; }
      if (sx < x) out.push([sx, x - sx, sy]);
      if (ex > x + slotW) out.push([x + slotW, ex - (x + slotW), sy]);
    }
    out.push([x, slotW, y + slotH]);
    out.sort((a, b) => a[0] - b[0]);
    skyline.length = 0;
    for (const seg of out) {
      const last = skyline[skyline.length - 1];
      if (last && last[2] === seg[2] && last[0] + last[1] === seg[0]) last[1] += seg[1];
      else skyline.push([...seg]);
    }
  }
  return positions;
}

/** Anchors sent to the Rust renderer, aliases included.
 * @returns {Record<string, [number, number, number, number]>} */
export function maqueteAnchors() {
  return {
    ...MAQUETE_ANCHORS,
    ...Object.fromEntries(
      Object.entries(MAQUETE_ALIASES)
        .filter(([, target]) => MAQUETE_ANCHORS[target])
        .map(([alias, target]) => [alias, MAQUETE_ANCHORS[target]]),
    ),
  };
}
