// Construction card art: the building's real sprite (the same one the map
// shows, in the current theme and sprite mode) instead of an emoji over a
// gradient. In image mode (the default) the card draws from the theme atlas
// the map already downloads, so card and map show the same art; in
// procedural mode it paints the procedural sprite. Tools without a building
// (roads, districts, water main) get their own simple drawing. Card HTML
// comes from Rust and is rewritten; art is prepended once per card (class
// `with-art`) from dock.js.
import { paintSprite } from './sprites.js?v=dc65166';
import { readTheme, themeValid } from './themes.js?v=dc65166';
import { readSpriteMode } from './sprite-atlas.js?v=dc65166';
import { DISTRICT_TINTS } from './constants.js?v=dc65166';

// Tool -> sprite, when not is the `srv_<Ferramenta>` of services.
const SPRITE_OF_CARD = {
  Housing: 'res_low_l1_1x1', HousingHigh: 'res_high_l1_1x1',
  Commerce: 'com_low_l1_1x1', CommerceHigh: 'com_high_l1_1x1', Industry: 'ind_l1_1x1',
  CommerceOffice: 'office_1x1', CommerceHotel: 'hotel_1x1',
  IndustryFarm: 'farm_1x1', IndustryFood: 'food_1x1',
  IndustrySawmill: 'sawmill_1x1', IndustryFurniture: 'furniture_1x1',
  Metro: 'srv_Metro',
  Power: 'srv_power', Coal: 'srv_coal', Wind: 'srv_wind', Substation: 'srv_substation',
  Water: 'srv_water', Intake: 'srv_intake', Reservoir: 'srv_reservoir', Upkeep: 'srv_upkeep',
  Discharge: 'srv_Discharge', Treatment: 'srv_Treatment',
  Waste: 'srv_waste', Landfill: 'srv_landfill', Incinerator: 'srv_incinerator', Recycling: 'srv_recycling',
  Health: 'srv_health', HealthPost: 'srv_HealthPost',
  Cemetery: 'srv_cemetery', Crematorium: 'srv_crematorium',
  Education: 'srv_education', HighSchool: 'srv_high_school', College: 'srv_college',
  Police: 'srv_police', PolicePost: 'srv_police_post',
  Firefighters: 'srv_firefighters', FirefightersPost: 'srv_FirefightersPost',
  Park: 'srv_park', Square: 'srv_square',
  Garage: 'srv_garage', CargoTerminal: 'srv_CargoTerminal',
  Daycare: 'srv_Daycare', FamilyHealth: 'srv_FamilyHealth', Library: 'srv_Library',
  SportsCourt: 'srv_SportsCourt', StreetMarket: 'srv_StreetMarket', TrafficGuard: 'srv_TrafficGuard',
  UrgentCare: 'srv_UrgentCare', FullTimeSchool: 'srv_FullTimeSchool',
  PoliceStation: 'srv_PoliceStation', CivilDefense: 'srv_CivilDefense',
  CulturalCenter: 'srv_CulturalCenter', GymPool: 'srv_GymPool',
  EcoPoint: 'srv_EcoPoint', Solar: 'srv_Solar', Composting: 'srv_Composting', Drainage: 'srv_Drainage', Battery: 'srv_Battery', TransferStation: 'srv_TransferStation', SmartGrid: 'srv_SmartGrid',
  RegulatedVan: 'srv_RegulatedVan', BikeParking: 'srv_BikeParking', NeighborhoodTerminal: 'srv_NeighborhoodTerminal',
  BrtStation: 'srv_BrtStation', PassengerStation: 'srv_PassengerStation', SocialHousing: 'srv_SocialHousing',
  TechPark: 'srv_TechPark', UniversityHospital: 'srv_UniversityHospital',
  TheaterConvention: 'srv_TheaterConvention', WaterfrontPark: 'srv_WaterfrontPark',
  RegionalAirport: 'srv_RegionalAirport',
  HousingMedium: 'res_med_l1_1x1', CommerceNeighborhood: 'com_low_l1_1x1', MixedUse: 'com_high_l1_1x1', HistoricCenter: 'com_high_l1_1x1',
  IndustryHeavy: 'ind_l2_1x1', Logistics: 'srv_CargoTerminal', Preservation: 'preservation_1x1',
};

const cache = new Map();

/** Sprite recortado in content (without the margin empty of cell). */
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

// Theme atlas (bitmap + sprite UVs) for image-mode cards, loaded once per
// theme; cards painted before it arrives are repainted when it lands.
const atlasByTheme = new Map();
const pendingCards = [];

function loadThemeAtlas(theme) {
  if (atlasByTheme.has(theme)) return atlasByTheme.get(theme);
  // Keep only the active theme's bitmap resident (a 4096x4096 sheet per
  // visited theme adds up on the phone); switching back reloads it.
  for (const [other, entry] of atlasByTheme) {
    entry.atlas?.bitmap.close?.();
    atlasByTheme.delete(other);
  }
  const entry = { ready: null };
  entry.ready = (async () => {
    try {
      const base = `assets/${themeValid(theme)}/atlas`;
      const [manifest, bitmap] = await Promise.all([
        fetch(`${base}.json?v=dc65166`).then((r) => (r.ok ? r.json() : null)),
        fetch(`${base}.png?v=dc65166`)
          .then((r) => (r.ok ? r.blob() : null))
          .then((blob) => (blob ? createImageBitmap(blob) : null)),
      ]);
      if (!manifest || !bitmap) return null;
      return { bitmap, sprites: manifest.sprites, width: manifest.width, height: manifest.height };
    } catch {
      return null; // atlas unavailable: cards keep the procedural art
    }
  })();
  entry.ready.then((atlas) => {
    entry.atlas = atlas;
    if (!atlas) return;
    for (const card of pendingCards.splice(0)) {
      if (card.theme === theme && card.canvas.isConnected) {
        drawAtlasSprite(card.canvas.getContext('2d'), card.name, atlas, true);
      }
    }
  });
  atlasByTheme.set(theme, entry);
  return entry;
}

// Content box (alpha bbox) of an atlas art rect, cached per sprite: the
// Maquete Viva pieces carry transparent margin around the building, and
// framing the whole rect made the card icon small and off-center -- and a
// different size from the procedural art it repaints over. Crop to content,
// exactly like croppedSprite() does for the procedural painter.
const atlasCropCache = new Map();
function atlasCrop(name, atlas, sx, sy, sw, sh) {
  const key = `${name}:${sw}x${sh}`;
  if (atlasCropCache.has(key)) return atlasCropCache.get(key);
  const cell = document.createElement('canvas');
  cell.width = sw;
  cell.height = sh;
  const cellCtx = cell.getContext('2d');
  cellCtx.drawImage(atlas.bitmap, sx, sy, sw, sh, 0, 0, sw, sh);
  const data = cellCtx.getImageData(0, 0, sw, sh).data;
  let [x0, y0, x1, y1] = [sw, sh, 0, 0];
  for (let y = 0; y < sh; y += 2) {
    for (let x = 0; x < sw; x += 2) {
      if (data[(y * sw + x) * 4 + 3] > 8) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
    }
  }
  const crop = x1 > x0
    ? { x: x0, y: y0, width: x1 - x0 + 2, height: y1 - y0 + 2 }
    : { x: 0, y: 0, width: sw, height: sh };
  atlasCropCache.set(key, crop);
  return crop;
}

/** Draws the sprite art rect from the theme atlas (UV is the art rect, #239). */
function drawAtlasSprite(ctx, name, atlas, repaint = false) {
  const uv = atlas.sprites[name];
  if (!uv) return false;
  const sx = Math.round(uv[0] * atlas.width);
  const sy = Math.round(uv[1] * atlas.height);
  const sw = Math.round((uv[2] - uv[0]) * atlas.width);
  const sh = Math.round((uv[3] - uv[1]) * atlas.height);
  if (repaint) ctx.clearRect(0, 0, 264, 176);
  const crop = atlasCrop(name, atlas, sx, sy, sw, sh);
  // The card canvas (264x176) is displayed at 130x76 CSS px, so a square
  // tile needs a wider destination rect to appear square on screen.
  // Fit the cropped content by its real aspect (Maquete Viva pieces are
  // taller than the footprint): never stretch the building to the card,
  // and never frame the transparent margin as if it were building.
  const aspect = (crop.width / crop.height) * ((264 / 130) / (176 / 76));
  const h = Math.min(164, 248 / aspect);
  const w = h * aspect;
  ctx.fillStyle = 'rgb(60 35 10 / 18%)';
  ctx.beginPath();
  ctx.ellipse(132, 170, w * 0.42, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(
    atlas.bitmap, sx + crop.x, sy + crop.y, crop.width, crop.height,
    (264 - w) / 2, 172 - h, w, h,
  );
  return true;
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

// Drawings in coordenadas logical of 132 × 88 (the ctx already comes dobrado).
function road(ctx, tool) {
  const asphalt = '#4b5563';
  const sidewalk = '#d6c9ae';
  const band = (x, y, w, h) => { ctx.fillStyle = '#f8fafc'; ctx.fillRect(x, y, w, h); };
  if (tool === 'Pedestrian') {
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
  if (tool === 'Roundabout') {
    ctx.fillStyle = sidewalk; ctx.fillRect(8, 6, 116, 76);
    ctx.fillStyle = asphalt;
    ctx.fillRect(56, 6, 20, 76); ctx.fillRect(8, 34, 116, 20);
    ctx.beginPath(); ctx.arc(66, 44, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5da24a'; ctx.beginPath(); ctx.arc(66, 44, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#357338'; ctx.beginPath(); ctx.arc(66, 42, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(66, 44, 23, 0, Math.PI * 2); ctx.stroke();
    return;
  }
  if (tool === 'TrafficLight') {
    ctx.fillStyle = sidewalk; ctx.fillRect(8, 6, 116, 76);
    ctx.fillStyle = asphalt;
    ctx.fillRect(48, 6, 36, 76); ctx.fillRect(8, 28, 116, 32);
    for (let y = 10; y < 80; y += 14) band(65, y, 2.5, 7);
    ctx.fillStyle = '#1f2937'; ctx.fillRect(90, 14, 4, 52);
    ctx.beginPath(); ctx.roundRect(86, 8, 13, 30, 4); ctx.fill();
    for (const [y, color] of [[15, '#ef4444'], [23, '#f59e0b'], [31, '#22c55e']]) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(92.5, y, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  if (tool === 'TreeStreet' || tool === 'MarketStreet') {
    ctx.fillStyle = tool === 'MarketStreet' ? '#e8d9a8' : '#5b6b52'; ctx.fillRect(8, 6, 116, 76);
    ctx.fillStyle = asphalt; ctx.fillRect(44, 6, 44, 76);
    for (const [x, y] of [[24, 24], [108, 24], [24, 66], [108, 66]]) {
      ctx.fillStyle = '#357338'; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#529b47'; ctx.beginPath(); ctx.arc(x - 3, y - 3, 8, 0, Math.PI * 2); ctx.fill();
    }
    if (tool === 'MarketStreet') {
      for (const [x, c] of [[52, '#dc2626'], [70, '#16a34a']]) { ctx.fillStyle = c; ctx.fillRect(x, 36, 14, 14); }
    }
    return;
  }
  if (tool === 'Viaduct') {
    ctx.fillStyle = sidewalk; ctx.fillRect(8, 6, 116, 76);
    ctx.fillStyle = asphalt; ctx.fillRect(48, 6, 36, 76); ctx.fillRect(8, 28, 116, 32);
    ctx.fillStyle = '#d6d3d1'; ctx.fillRect(20, 38, 92, 12);
    ctx.fillStyle = '#78716c'; ctx.fillRect(20, 50, 92, 4);
    for (const x of [28, 62, 96]) { ctx.fillStyle = '#a8a29e'; ctx.fillRect(x, 54, 6, 22); }
    return;
  }
  const width = tool === 'Avenue' ? 76 : tool === 'Collector' ? 60 : 44;
  const x = (132 - width) / 2;
  ctx.fillStyle = sidewalk; ctx.fillRect(x - 9, 6, width + 18, 76);
  ctx.fillStyle = asphalt; ctx.fillRect(x, 6, width, 76);
  if (tool === 'Avenue') {
    ctx.fillStyle = '#5da24a'; ctx.fillRect(62, 6, 8, 76);
    for (const fx of [46, 84]) for (let y = 10; y < 80; y += 14) band(fx, y, 2.5, 7);
  } else if (tool === 'BikeLane' || tool === 'BusLane') {
    ctx.fillStyle = tool === 'BikeLane' ? '#2e6e54' : '#3a4a6e'; ctx.fillRect(x, 6, width, 76);
    ctx.fillStyle = tool === 'BikeLane' ? '#4ade80' : '#93c5fd'; ctx.fillRect(62, 6, 8, 76);
    for (let y = 10; y < 80; y += 14) band(65, y, 2.5, 7);
  } else if (tool === 'OneWay') {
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
  const number = Number(tool.slice(8));
  const color = DISTRICT_TINTS[number - 1] || '#9ca3af';
  ctx.beginPath();
  ctx.moveTo(66, 10); ctx.lineTo(118, 44); ctx.lineTo(66, 78); ctx.lineTo(14, 44);
  ctx.closePath();
  ctx.fillStyle = color; ctx.globalAlpha = 0.82; ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgb(255 253 247 / 75%)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(40, 27); ctx.lineTo(92, 61); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(92, 27); ctx.lineTo(40, 61); ctx.stroke();
  if (tool === 'DistrictErase') {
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

function railTrack(ctx) {
  ctx.fillStyle = '#78716c'; ctx.fillRect(36, 6, 60, 76);
  ctx.fillStyle = '#57534e';
  for (let y = 10; y < 80; y += 11) ctx.fillRect(42, y, 48, 5);
  ctx.fillStyle = '#e7e5e4';
  ctx.fillRect(49, 6, 5, 76); ctx.fillRect(78, 6, 5, 76);
}

const OWN_DRAWING = {
  street: road, Avenue: road, OneWay: road, Pedestrian: road,
  Roundabout: road, TrafficLight: road, WaterMain: waterMain, RailTrack: railTrack,
  Collector: road, TreeStreet: road, BikeLane: road, BusLane: road, MarketStreet: road, Viaduct: road,
};

/** Paints the arte of cards still without arte inside of `#opcoes`. */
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
    const spriteName = SPRITE_OF_CARD[tool] || `srv_${tool}`;
    let painted = false;
    if (readSpriteMode() === 'image') {
      const entry = loadThemeAtlas(theme);
      if (entry.atlas) painted = drawAtlasSprite(ctx, spriteName, entry.atlas);
      if (!painted) {
        // Procedural now, image art repainted over it when the atlas lands.
        painted = drawSprite(ctx, spriteName, theme);
        if (painted && !entry.atlas) pendingCards.push({ canvas, name: spriteName, theme });
      }
    } else {
      painted = drawSprite(ctx, spriteName, theme);
    }
    if (!painted && tool.startsWith('District')) {
      ctx.scale(2, 2); district(ctx, tool); painted = true;
    } else if (!painted && OWN_DRAWING[tool]) {
      ctx.scale(2, 2); OWN_DRAWING[tool](ctx, tool); painted = true;
    }
    if (!painted) continue; // without arte known: stays the glifo of CSS
    btn.classList.add('with-art');
    btn.prepend(canvas);
  }
}
