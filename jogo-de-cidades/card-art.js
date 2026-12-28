// Arte of cartões of construção: o sprite real of prédio (o same of
// map, in theme current) in lugar of emoji over gradiente. Ferramenta
// without prédio (roads, distritos, water_main) ganha drawing próprio simples.
// O HTML of cartão vem of Rust e é reescrito; a arte enters per up,
// one vez per cartão (class `with-arte`), a partir of dock.js.
import { paintSprite } from './sprites.js?v=2dd1fc5';
import { readTheme } from './themes.js?v=2dd1fc5';

// Ferramenta -> sprite, quando não é o `srv_<Ferramenta>` of serviços.
const SPRITE_OF_CARD = {
  Moradia: 'house_1', MoradiaAlta: 'res3_0',
  Comercio: 'shop_1', ComercioAlta: 'com3_0', Industria: 'ind2_0',
  ComercioEscritorio: 'esc_0', ComercioHotel: 'hotel_0',
  IndustriaFazenda: 'farm_0', IndustriaAlimentos: 'foods_0',
  IndustriaMadeireira: 'sawmill_0', IndustriaMoveis: 'furniture_0',
  Trilho: 'srv_station', Metro: 'srv_Metro',
  Power: 'srv_power', Coal: 'srv_coal', Wind: 'srv_wind', Substation: 'srv_substation',
  Water: 'srv_water', Intake: 'srv_intake', Reservoir: 'srv_reservoir', Upkeep: 'srv_upkeep',
  Despejo: 'srv_Despejo', Tratamento: 'srv_Tratamento',
  Waste: 'srv_waste', Landfill: 'srv_landfill', Incinerator: 'srv_incinerator', Recycling: 'srv_recycling',
  Health: 'srv_health', PostHealth: 'srv_PostoSaude', PostoSaude: 'srv_PostoSaude',
  Cemetery: 'srv_cemetery', Crematorium: 'srv_crematorium', Crematorio: 'srv_crematorium',
  Educacao: 'srv_education', EnsinoMedio: 'srv_EnsinoMedio', Faculdade: 'srv_college',
  Police: 'srv_police', PostPolicial: 'srv_PostoPolicial',
  Firefighters: 'srv_firefighters', PostFirefighters: 'srv_PostoBombeiros',
  Park: 'srv_park', Parque: 'srv_park', Square: 'srv_square', Praca: 'srv_square',
  Garage: 'srv_garage', Garagem: 'srv_garage', TerminalDeCarga: 'srv_TerminalDeCarga', TerminalOfCargo: 'srv_TerminalDeCarga',
};
// Tintas of distritos, at mesmas of map (renderer/land.rs).
const TINTS = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#009688', '#1e88e5', '#8e24aa', '#ec407a'];

const cache = new Map();

/** Sprite recortado in conteúdo (without a margin empty of célula). */
function croppedSprite(name, theme) {
  const key = `${theme}:${name}`;
  if (cache.has(key)) return cache.get(key);
  const cell = document.createElement('canvas');
  cell.width = cell.height = 160;
  let crop = null;
  if (paintSprite(cell.getContext('2d'), name, theme)) {
    const ctx = cell.getContext('2d');
    const data = ctx.getImageData(0, 0, 160, 160).data;
    let [x0, y0, x1, y1] = [160, 160, 0, 0];
    for (let y = 0; y < 160; y += 2) {
      for (let x = 0; x < 160; x += 2) {
        if (data[(y * 160 + x) * 4 + 3] > 8) {
          x0 = Math.min(x0, x); x1 = Math.max(x1, x);
          y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
      }
    }
    if (x1 > x0) crop = { cell, x0, y0, width: x1 - x0 + 2, height: y1 - y0 + 2 };
  }
  cache.set(key, crop);
  return crop;
}

function drawSprite(ctx, name, theme) {
  const s = croppedSprite(name, theme);
  if (!s) return false;
  const scale = Math.min(248 / s.width, 164 / s.height);
  const w = s.width * scale;
  const h = s.height * scale;
  ctx.fillStyle = 'rgb(60 35 10 / 18%)';
  ctx.beginPath();
  ctx.ellipse(132, 170, w * 0.42, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(s.cell, s.x0, s.y0, s.width, s.height, (264 - w) / 2, 172 - h, w, h);
  return true;
}

// Desenhos in coordenadas lógicas of 132 × 88 (o ctx já vem dobrado).
function road(ctx, tool) {
  const asfalto = '#4b5563';
  const sidewalk = '#d6c9ae';
  const band = (x, y, w, h) => { ctx.fillStyle = '#f8fafc'; ctx.fillRect(x, y, w, h); };
  if (tool === 'Calcadao') {
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(8, 6, 116, 76);
    ctx.strokeStyle = 'rgb(150 120 80 / 35%)'; ctx.lineWidth = 1;
    for (let x = 8; x <= 124; x += 14.5) { ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, 82); ctx.stroke(); }
    for (let y = 6; y <= 82; y += 12.7) { ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(124, y); ctx.stroke(); }
    for (const [x, y] of [[26, 24], [106, 24], [26, 66], [106, 66]]) {
      ctx.fillStyle = '#357338'; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#529b47'; ctx.beginPath(); ctx.arc(x - 3, y - 3, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#92400e'; ctx.fillRect(52, 40, 28, 5);
    return;
  }
  if (tool === 'Rotatoria') {
    ctx.fillStyle = sidewalk; ctx.fillRect(8, 6, 116, 76);
    ctx.fillStyle = asfalto;
    ctx.fillRect(56, 6, 20, 76); ctx.fillRect(8, 34, 116, 20);
    ctx.beginPath(); ctx.arc(66, 44, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5da24a'; ctx.beginPath(); ctx.arc(66, 44, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#357338'; ctx.beginPath(); ctx.arc(66, 42, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(66, 44, 23, 0, Math.PI * 2); ctx.stroke();
    return;
  }
  if (tool === 'Semaforo') {
    ctx.fillStyle = sidewalk; ctx.fillRect(8, 6, 116, 76);
    ctx.fillStyle = asfalto;
    ctx.fillRect(48, 6, 36, 76); ctx.fillRect(8, 28, 116, 32);
    for (let y = 10; y < 80; y += 14) band(65, y, 2.5, 7);
    ctx.fillStyle = '#1f2937'; ctx.fillRect(90, 14, 4, 52);
    ctx.beginPath(); ctx.roundRect(86, 8, 13, 30, 4); ctx.fill();
    for (const [y, color] of [[15, '#ef4444'], [23, '#f59e0b'], [31, '#22c55e']]) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(92.5, y, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  const width = tool === 'Avenida' ? 76 : 44;
  const x = (132 - width) / 2;
  ctx.fillStyle = sidewalk; ctx.fillRect(x - 9, 6, width + 18, 76);
  ctx.fillStyle = asfalto; ctx.fillRect(x, 6, width, 76);
  if (tool === 'Avenida') {
    ctx.fillStyle = '#5da24a'; ctx.fillRect(62, 6, 8, 76);
    for (const fx of [46, 84]) for (let y = 10; y < 80; y += 14) band(fx, y, 2.5, 7);
  } else if (tool === 'MaoUnica') {
    ctx.fillStyle = '#f8fafc';
    for (const y of [22, 50]) {
      ctx.beginPath();
      ctx.moveTo(66, y - 9); ctx.lineTo(75, y + 2); ctx.lineTo(69, y + 2);
      ctx.lineTo(69, y + 10); ctx.lineTo(63, y + 10); ctx.lineTo(63, y + 2);
      ctx.lineTo(57, y + 2); ctx.closePath(); ctx.fill();
    }
  } else {
    for (let y = 10; y < 80; y += 14) band(65, y, 2.5, 7);
  }
}

function district(ctx, tool) {
  const number = Number(tool.slice(6));
  const color = TINTS[number - 1] || '#9ca3af';
  ctx.beginPath();
  ctx.moveTo(66, 10); ctx.lineTo(118, 44); ctx.lineTo(66, 78); ctx.lineTo(14, 44);
  ctx.closePath();
  ctx.fillStyle = color; ctx.globalAlpha = 0.82; ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgb(255 253 247 / 75%)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(40, 27); ctx.lineTo(92, 61); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(92, 27); ctx.lineTo(40, 61); ctx.stroke();
  if (tool === 'BairroApagar') {
    ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(50, 28); ctx.lineTo(82, 60); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(82, 28); ctx.lineTo(50, 60); ctx.stroke();
  }
}

function waterMain(ctx) {
  ctx.fillStyle = '#b5dff2'; ctx.fillRect(8, 6, 116, 76);
  ctx.fillStyle = '#0369a1';
  ctx.beginPath(); ctx.roundRect(14, 36, 104, 17, 8); ctx.fill();
  ctx.fillStyle = '#38bdf8'; ctx.fillRect(14, 39, 104, 5);
  for (const x of [38, 88]) {
    ctx.fillStyle = '#075985'; ctx.fillRect(x, 33, 7, 23);
  }
  ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(66, 28, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(56, 28); ctx.lineTo(76, 28); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(66, 18); ctx.lineTo(66, 38); ctx.stroke();
  ctx.fillStyle = '#075985'; ctx.fillRect(63, 36, 6, 8);
}

const OWN_DRAWING = {
  street: road, Avenida: road, MaoUnica: road, Calcadao: road,
  Rotatoria: road, Semaforo: road, Adutora: waterMain,
};

/** Pinta a arte of cartões ainda without arte inside of `#opcoes`. */
export function paintArt(options) {
  const theme = readTheme();
  for (const btn of options.querySelectorAll('#cards button[data-tool]:not(.with-art)')) {
    const tool = btn.dataset.tool;
    const canvas = document.createElement('canvas');
    canvas.className = 'art';
    canvas.width = 264;
    canvas.height = 176;
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    let painted = drawSprite(ctx, SPRITE_OF_CARD[tool] || `srv_${tool}`, theme);
    if (!painted && tool.startsWith('Bairro')) {
      ctx.scale(2, 2); district(ctx, tool); painted = true;
    } else if (!painted && OWN_DRAWING[tool]) {
      ctx.scale(2, 2); OWN_DRAWING[tool](ctx, tool); painted = true;
    }
    if (!painted) continue; // without arte conhecida: stays o glifo of CSS
    btn.classList.add('with-art');
    btn.prepend(canvas);
  }
}
