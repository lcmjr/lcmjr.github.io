// Sprites of veículos in TOP-DOWN clean (front for east; west é espelho
// in renderer, south `_s` e north `_n` são o same drawing girado 90°, without
// distorção) e pedestrians with arquétipos. A view 2.5D in três quartos was
// reprovada pelo Luiz ("mega distorcidos") in 2026-12-26: car if lê of
// up, in proporção of scale única (car 4,4 × 1,8 m). Personalidade of
// street brasileira: táxi with luminoso, car of aplicativo, fusca raro,
// picape with cargo, fleet caracterizada. Tudo procedural, célula of 160 px.

import { assemblePedestrians } from './sprites-pedestrians.js?v=01442b0';

const VIDRO = '#22344a';
const BRILHO = 'rgba(186,230,253,0.55)';
const CONTORNO = '#16202e';

// Veículo top-down: length `w` e width `h` in proporção real of
// scale. `cabine` desloca a cabine (hatch recuada, picape in front).
// `extra`: tetoSolar, band, luminoso, adesivo, cargo, detail (fleet).
function car(ctx, color, cap, w = 96, h = 40, cabine = 0, extra = {}, view = 'lateral') {
  if (view !== 'lateral') {
    // Sul: front for low; north: front for up. Mesmo drawing girado.
    ctx.save();
    ctx.translate(80, 80);
    ctx.rotate(view === 'front' ? Math.PI / 2 : -Math.PI / 2);
    ctx.translate(-80, -80);
    car(ctx, color, cap, w, h, cabine, extra, 'lateral');
    ctx.restore();
    return;
  }
  const x = (160 - w) / 2;
  const y = (160 - h) / 2;
  const treasuryHigh = ['bus', 'truck', 'waste', 'ambulance', 'hearse', 'firefighter'].includes(
    extra.detail,
  );
  const treasury = (cx, cy, cw, ch, r, preenchimento) => {
    ctx.fillStyle = preenchimento;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, r);
    ctx.fill();
    ctx.strokeStyle = CONTORNO;
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  // Sombra discreta, deslocada for sudeste.
  ctx.fillStyle = 'rgba(10,16,22,0.25)';
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 4, w, h, h * 0.32);
  ctx.fill();

  // Rodas: four, espiando in laterais, with calota.
  for (const rx of [x + w * 0.16, x + w * 0.76]) {
    for (const ry of [y - 3, y + h - 6]) {
      treasury(rx, ry, w * 0.13, 9, 3, '#11161d');
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(rx + w * 0.04, ry + 2.5, w * 0.05, 4);
    }
  }

  // Carroceria: color full with glow in center (power of up). Sem gradiente:
  // o atlas of software of validação visual não reproduz createLinearGradient.
  treasury(x, y, w, h, h * 0.3, color);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.roundRect(x + 4, y + h * 0.32, w - 8, h * 0.36, h * 0.18);
  ctx.fill();

  // Faróis in front (east) e lanternas atrás (west).
  for (const ly of [y + 3, y + h - 10]) {
    treasury(x + w - 7, ly, 6, 7, 2, '#fef9c3');
    treasury(x + 1, ly, 5, 7, 2, '#dc2626');
  }
  if (extra.band) {
    // Faixa lateral of two sides (táxi).
    ctx.fillStyle = extra.band;
    ctx.fillRect(x + 6, y + 2, w - 14, 4);
    ctx.fillRect(x + 6, y + h - 6, w - 14, 4);
  }

  if (treasuryHigh) {
    detailTopo(ctx, extra.detail, { x, y, w, h, color, cap, treasury });
    return;
  }

  // Cabine: for-brisa, cap, glass traseiro e vidros laterais.
  const cabX = x + w * 0.34 + cabine * 0.55; // início of cap
  const cabEnd = x + w * 0.68 + cabine * 0.35; // end of cap
  const margin = h * 0.14;
  // Para-brisa sloped (trapézio) e glass traseiro.
  ctx.fillStyle = VIDRO;
  ctx.beginPath();
  ctx.moveTo(cabEnd, y + margin);
  ctx.lineTo(cabEnd + w * 0.1, y + margin + 4);
  ctx.lineTo(cabEnd + w * 0.1, y + h - margin - 4);
  ctx.lineTo(cabEnd, y + h - margin);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = CONTORNO;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = BRILHO;
  ctx.fillRect(cabEnd + 2, y + margin + 3, 3, h - margin * 2 - 6);
  if (cabine <= 0) {
    ctx.fillStyle = VIDRO;
    ctx.beginPath();
    ctx.moveTo(cabX, y + margin);
    ctx.lineTo(cabX - w * 0.08, y + margin + 4);
    ctx.lineTo(cabX - w * 0.08, y + h - margin - 4);
    ctx.lineTo(cabX, y + h - margin);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Teto e vidros laterais.
  treasury(cabX, y + margin, cabEnd - cabX, h - margin * 2, 6, cap);
  ctx.fillStyle = VIDRO;
  ctx.fillRect(cabX + 3, y + margin - 2, cabEnd - cabX - 6, 4);
  ctx.fillRect(cabX + 3, y + h - margin - 2, cabEnd - cabX - 6, 4);
  // Coluna central e espelhos.
  ctx.fillStyle = color;
  ctx.fillRect((cabX + cabEnd) / 2 - 2, y + margin - 2, 4, h - margin * 2 + 4);
  for (const my of [y - 2, y + h - 3]) treasury(cabEnd + 2, my, 7, 5, 2, cap);
  if (extra.capSolar) treasury(cabX + 6, y + h * 0.3, cabEnd - cabX - 12, h * 0.4, 3, VIDRO);
  if (extra.luminoso) {
    treasury((cabX + cabEnd) / 2 - 11, 80 - 6, 22, 12, 3, '#facc15');
    ctx.fillStyle = '#713f12';
    ctx.fillRect((cabX + cabEnd) / 2 - 7, 80 - 2, 14, 4);
  }
  if (extra.adesivo) {
    // Adesivo of aplicativo in corner of for-brisa.
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(cabEnd + w * 0.07, y + margin + 6, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = CONTORNO;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  if (cabine > 0) {
    // Caçamba of picape atrás of cabine, with frisos e cargo.
    treasury(x + 5, y + 5, cabX - x - 12, h - 10, 3, '#2b3644');
    ctx.strokeStyle = 'rgba(148,163,184,0.5)';
    ctx.lineWidth = 2;
    for (let lx = x + 12; lx < cabX - 12; lx += 9) {
      ctx.beginPath();
      ctx.moveTo(lx, y + 7);
      ctx.lineTo(lx, y + h - 7);
      ctx.stroke();
    }
    if (extra.cargo) {
      treasury(x + 9, y + 8, 22, h - 16, 2, '#b45309');
      treasury(x + 14, y + 12, 15, h - 24, 2, '#d97706');
    }
  }
  detailTopo(ctx, extra.detail, { x, y, w, h, color, cap, treasury, cabX, cabEnd });
}

// Detalhes of fleet vistos of up: o cap account quem é.
function detailTopo(ctx, detail, g) {
  const { x, y, w, h, treasury } = g;
  if (!detail) return;
  if (detail === 'ambulance') {
    // Baú white, for-brisa in front e cruz vermelha in cap.
    treasury(x + w * 0.78, y + 4, w * 0.16, h - 8, 3, VIDRO);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(x + 8, 80 - 4, w * 0.6, 8);
    ctx.fillRect(x + w * 0.3, 80 - 13, 9, 26);
    ctx.fillRect(x + w * 0.3 - 8, 80 - 4, 25, 8);
  } else if (detail === 'police') {
    // Teto white with distintivo e band blue in laterais.
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 6, y + 2, w - 14, 4);
    ctx.fillRect(x + 6, y + h - 6, w - 14, 4);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc((g.cabX + g.cabEnd) / 2, 80, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = CONTORNO;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (detail === 'firefighter') {
    // Escada in center of cap e compartimentos in laterais.
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 3;
    for (const ly of [80 - 6, 80 + 6]) {
      ctx.beginPath();
      ctx.moveTo(x + 10, ly);
      ctx.lineTo(x + w * 0.72, ly);
      ctx.stroke();
    }
    ctx.lineWidth = 2;
    for (let lx = x + 16; lx < x + w * 0.72; lx += 11) {
      ctx.beginPath();
      ctx.moveTo(lx, 80 - 6);
      ctx.lineTo(lx, 80 + 6);
      ctx.stroke();
    }
    treasury(x + w * 0.8, y + 4, w * 0.14, h - 8, 3, VIDRO);
    ctx.strokeStyle = 'rgba(254,226,226,0.8)';
    for (const cx of [x + 10, x + 34, x + 58]) {
      ctx.strokeRect(cx, y + 4, 20, 8);
      ctx.strokeRect(cx, y + h - 12, 20, 8);
    }
  } else if (detail === 'bus') {
    // Teto neutral (o renderer tinge with a color of row), air-conditioned,
    // for-brisa, letreiro of destination e door dupla in lateral south.
    treasury(x + w * 0.3, 80 - h * 0.22, w * 0.34, h * 0.44, 4, '#cbd5e1');
    treasury(x + w - 16, y + 4, 10, h - 8, 3, VIDRO);
    ctx.fillStyle = '#111827';
    ctx.fillRect(x + w - 5, 80 - 9, 4, 18);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + w - 4, 80 - 6, 2, 12);
    ctx.fillStyle = VIDRO;
    for (let wx = x + 10; wx < x + w - 30; wx += 22) {
      ctx.fillRect(wx, y + 2, 16, 4);
      ctx.fillRect(wx, y + h - 6, 16, 4);
    }
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + w - 34, y + h - 7, 18, 5);
  } else if (detail === 'waste') {
    // Compactador with frisos atrás e band zebrada in traseira.
    treasury(x + w * 0.72, y + 4, w * 0.2, h - 8, 3, VIDRO);
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 3;
    for (let lx = x + 18; lx < x + w * 0.68; lx += 15) {
      ctx.beginPath();
      ctx.moveTo(lx, y + 5);
      ctx.lineTo(lx, y + h - 5);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#111827' : '#facc15';
      ctx.fillRect(x + 2, y + 3 + i * ((h - 6) / 4), 7, (h - 6) / 4);
    }
  } else if (detail === 'hearse') {
    // Plataforma atrás with guincho e beacon âmbar in cabine.
    treasury(x + 5, y + 5, w * 0.58, h - 10, 3, '#3f3f46');
    ctx.strokeStyle = 'rgba(161,161,170,0.6)';
    ctx.lineWidth = 2;
    for (let lx = x + 14; lx < x + w * 0.6; lx += 11) {
      ctx.beginPath();
      ctx.moveTo(lx, y + 7);
      ctx.lineTo(lx, y + h - 7);
      ctx.stroke();
    }
    treasury(x + w * 0.68, y + 5, w * 0.16, h - 10, 3, VIDRO);
    treasury(x + w * 0.66, 80 - 6, 12, 12, 3, '#f59e0b');
  } else if (detail === 'truck') {
    // Baú light atrás of cabine, with band refletiva.
    treasury(x + 3, y + 3, w * 0.6, h - 6, 3, '#eef1f4');
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x + w * 0.6 - 2, y + 3, 5, h - 6);
    treasury(x + w * 0.76, y + 4, w * 0.16, h - 8, 3, VIDRO);
  }
}

// Fusca top-down: silhueta oval inconfundível, faróis redondos, renderer atrás.
function fusca(ctx, view = 'lateral') {
  if (view !== 'lateral') {
    ctx.save();
    ctx.translate(80, 80);
    ctx.rotate(view === 'front' ? Math.PI / 2 : -Math.PI / 2);
    ctx.translate(-80, -80);
    fusca(ctx, 'lateral');
    ctx.restore();
    return;
  }
  const w = 92;
  const h = 42;
  const x = (160 - w) / 2;
  const y = (160 - h) / 2;
  ctx.fillStyle = 'rgba(10,16,22,0.25)';
  ctx.beginPath();
  ctx.ellipse(83, 84, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const rx of [x + 12, x + w - 24]) {
    for (const ry of [y - 3, y + h - 6]) {
      ctx.fillStyle = '#11161d';
      ctx.beginPath();
      ctx.roundRect(rx, ry, 12, 9, 3);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(rx + 4, ry + 2.5, 4, 4);
    }
  }
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(80, 80, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = CONTORNO;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Cabine oval with for-brisa e glass traseiro.
  ctx.fillStyle = VIDRO;
  ctx.beginPath();
  ctx.ellipse(84, 80, 24, h * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(82, 80, 15, h * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = BRILHO;
  ctx.fillRect(96, 80 - h * 0.24, 4, h * 0.48);
  // Faróis redondos, lanternas e frisos of renderer atrás.
  for (const ly of [y + 6, y + h - 6]) {
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(x + w - 10, ly, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = CONTORNO;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(x + 9, ly, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(12,74,110,0.8)';
  ctx.lineWidth = 2;
  for (const dy of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(x + 10, 80 + dy);
    ctx.lineTo(x + 24, 80 + dy);
    ctx.stroke();
  }
}

// Cores of street brasileira: prata, white, black, red e blue.
// Ponto of parametrização of themes visuais: `desenhosVeiculos({ colors,
// people })` swap a paleta without tap in drawing; o acabamento per theme
// (detalheDoTema) enters per up, in four themes.
const COLORS = [
  ['#d7dde5', '#aeb9c6'], // prata
  ['#f4f6f8', '#d3dae2'], // white
  ['#333a44', '#171c23'], // black
  ['#dc2626', '#991b1b'], // red
  ['#2563eb', '#1e40af'], // blue
];
function assembleBase(colors) {
  const BASE = {};
  colors.forEach(([color, cap], i) => {
    BASE[`veh_sedan_${i}`] = (ctx, view) => car(ctx, color, cap, 96, 40, 0, { capSolar: i === 2 }, view);
    BASE[`veh_hatch_${i}`] = (ctx, view) => car(ctx, color, cap, 88, 40, -12, {}, view);
    BASE[`veh_picape_${i}`] = (ctx, view) =>
      car(ctx, color, cap, 104, 42, 26, { cargo: i === 0 || i === 3 }, view);
  });
  Object.assign(BASE, {
    // Táxi white with band e luminoso; car of app prata with adesivo; fusca raro.
    veh_taxi: (ctx, view) =>
      car(ctx, '#f4f6f8', '#d3dae2', 96, 40, 0, { band: '#f97316', luminoso: true }, view),
    veh_app: (ctx, view) => car(ctx, '#d7dde5', '#aeb9c6', 88, 40, -12, { adesivo: true }, view),
    veh_fusca: (ctx, view) => fusca(ctx, view),
    veh_truck: (ctx, view) => car(ctx, '#f97316', '#c2410c', 120, 46, 34, { detail: 'truck' }, view),
    // Ônibus neutral (white/gray): o renderer tinge o sprite with a color of row.
    veh_bus: (ctx, view) => car(ctx, '#e8edf2', '#f8fafc', 132, 47, 30, { detail: 'bus' }, view),
    veh_waste: (ctx, view) => car(ctx, '#2f7d32', '#e2e8e2', 120, 46, 34, { detail: 'waste' }, view),
    veh_hearse: (ctx, view) => car(ctx, '#18181b', '#27272a', 104, 42, -10, { detail: 'hearse' }, view),
    veh_ambulance: (ctx, view) =>
      car(ctx, '#f8fafc', '#ffffff', 108, 44, 26, { detail: 'ambulance' }, view),
    veh_police: (ctx, view) => car(ctx, '#1e3a8a', '#f8fafc', 96, 40, 0, { detail: 'police' }, view),
    veh_firefighter: (ctx, view) => car(ctx, '#b91c1c', '#dc2626', 122, 48, 30, { detail: 'firefighter' }, view),
  });
  return BASE;
}

export function desenhosVehicles(theme = {}) {
  const all = {};
  for (const [name, fn] of Object.entries(assembleBase(theme.colors ?? COLORS))) {
    all[name] = (ctx) => fn(ctx, 'lateral');
    all[`${name}_s`] = (ctx) => fn(ctx, 'front');
    all[`${name}_n`] = (ctx) => fn(ctx, 'back');
  }
  for (const [name, fn] of Object.entries(assemblePedestrians(theme.people))) {
    all[name] = fn;
  }
  return all;
}
