// Sprites 2.5D of industry and buildings of service (2 × 2) style Cities: Skylines.

export function stripedChimney(ctx, x, y, h) {
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(x, y - h, 12, h);
  ctx.fillStyle = '#f8fafc';
  for (let i = 6; i < h - 8; i += 14) ctx.fillRect(x, y - h + i, 12, 6);
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x - 1, y - h, 14, 4);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.beginPath();
  ctx.arc(x + 8, y - h - 7, 6, 0, Math.PI * 2);
  ctx.arc(x + 15, y - h - 13, 5, 0, Math.PI * 2);
  ctx.fill();
}

export function silo(ctx, cx, cy, r, color = '#cbd5e1') {
  ctx.fillStyle = 'rgba(10, 16, 22, 0.25)';
  ctx.beginPath();
  ctx.ellipse(cx + 6, cy + 6, r, r * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.arc(cx - r * 0.25, cy - r * 0.25, r * 0.35, 0, Math.PI * 2);
  ctx.fill();
}

function shedCap(ctx, x, y, w, d, h) {
  ctx.fillStyle = '#cbd5e1';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(x + 4, y - h + 6 + i * (d / 3.2), w - 8, 5);
  }
}

export function tank(ctx, cx, cy, r, color) {
  silo(ctx, cx, cy, r, '#e2e8f0');
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
  ctx.fill();
}
export function sign(ctx, x, y, color, letter) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  // Letter desenhada with tracos: source of atlas headless not ensures glifo.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (letter === 'M') {
    ctx.moveTo(x - 7, y + 7); ctx.lineTo(x - 7, y - 7); ctx.lineTo(x, y + 1);
    ctx.lineTo(x + 7, y - 7); ctx.lineTo(x + 7, y + 7);
  } else if (letter === 'T') {
    ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y - 7);
    ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 8);
  } else if (letter === 'F') {
    ctx.moveTo(x + 6, y - 7); ctx.lineTo(x - 5, y - 7); ctx.lineTo(x - 5, y + 8);
    ctx.moveTo(x - 5, y); ctx.lineTo(x + 4, y);
  } else if (letter === '♻') {
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
      ctx.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8);
      ctx.arc(x, y, 8, a, a + 1.5);
    }
  } else {
    // Engrenagem: circle with dentes.
    ctx.arc(x, y, 5.5, 0, Math.PI * 2);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.moveTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7);
      ctx.lineTo(x + Math.cos(a) * 10.5, y + Math.sin(a) * 10.5);
    }
  }
  ctx.stroke();
}



// Specialized industry (#243): dedicated piece per footprint size, painted
// in the native rect (152 px per lot side) like the canonical families.
function lotGround(ctx, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawingsIndustry({ box25d, roofTwoWaters, tree }) {
  const specialized = {
    farm(ctx, w, h) {
      lotGround(ctx, w, h, '#739c44');
      const rows = Math.max(4, Math.floor(h / 22));
      for (let i = 0; i < rows; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#5c8234' : '#a3b83b';
        ctx.fillRect(w * 0.42, 14 + i * ((h - 28) / rows), w * 0.52, (h - 28) / rows - 5);
      }
      box25d(ctx, 18, h * 0.42, Math.min(64, w * 0.3), 40, 22, { wall: '#b91c1c', shadow: '#7f1d1d', cap: '#991b1b', windows: 2 });
      roofTwoWaters(ctx, 18, h * 0.42, Math.min(64, w * 0.3), 40, 22, '#dc2626', '#991b1b');
      silo(ctx, 34, h - 34, 13, '#e2e8f0');
    },
    food(ctx, w, h) {
      lotGround(ctx, w, h, '#786c52');
      const bw = w * 0.62; const bd = Math.min(h * 0.5, 120);
      box25d(ctx, 16, Math.max(10, h * 0.14) + 34, bw, bd, 34, { wall: '#ea580c', shadow: '#c2410c', cap: '#f97316', windows: Math.max(3, Math.round(bw / 28)) });
      silo(ctx, w - 34, h * 0.3, 17, '#e5e7eb');
      silo(ctx, w - 34, h * 0.68, 17, '#e5e7eb');
    },
    sawmill(ctx, w, h) {
      lotGround(ctx, w, h, '#3d6338');
      const bw = w * 0.52; const bd = Math.min(h * 0.46, 110);
      box25d(ctx, 16, Math.max(10, h * 0.14) + 28, bw, bd, 28, { wall: '#92400e', shadow: '#78350f', cap: '#b45309', windows: 2 });
      const piles = Math.max(3, Math.floor(h / 34));
      for (let i = 0; i < piles; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#b4834e' : '#7c522c';
        ctx.fillRect(w * 0.62, 18 + i * ((h - 36) / piles), w * 0.32, (h - 36) / piles - 6);
      }
      tree(ctx, w - 24, 26, 15);
    },
    furniture(ctx, w, h) {
      lotGround(ctx, w, h, '#6e604b');
      const bw = w * 0.78; const bd = Math.min(h * 0.5, 120);
      const by = Math.max(10, h * 0.14) + 34;
      box25d(ctx, 16, by, bw, bd, 34, { wall: '#9a643d', shadow: '#734729', cap: '#d4b483', windows: Math.max(3, Math.round(bw / 28)), colorWindow: '#fef3c7' });
      shedCap(ctx, 16, by, bw, bd, 34);
      ctx.fillStyle = '#b4834e';
      ctx.fillRect(w - 44, h - 40, 30, 12);
      ctx.fillRect(w - 44, h - 24, 30, 12);
    },
  };
  const drawings = {};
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
