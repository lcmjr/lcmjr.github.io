// Sprites 2.5D of the buildings of legacy (identidade/region), same
// standard of the too much services: box, sign readable, trees.
export function drawingsLegacy({ box25d, tree, baseLand }) {
  const sign = (ctx, text, bg) => {
    ctx.fillStyle = bg;
    ctx.fillRect(38, 96, 84, 16);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(text, 80, 107);
  };
  return {
    srv_TechPark(ctx) {
      baseLand(ctx, '#d7ecec');
      box25d(ctx, 12, 58, 62, 56, 52, { wall: '#e0f2fe', shadow: '#bae6fd', cap: '#0e7490', windows: 4, colorWindow: '#a5f3fc' });
      box25d(ctx, 88, 66, 58, 48, 40, { wall: '#ecfeff', shadow: '#cffafe', cap: '#155e75', windows: 3, colorWindow: '#a5f3fc' });
      sign(ctx, 'PARQUE TEC', '#0e7490');
      tree(ctx, 16, 130, 16); tree(ctx, 144, 130, 16);
    },
    srv_UniversityHospital(ctx) {
      baseLand(ctx, '#f3e8e8');
      box25d(ctx, 14, 48, 132, 66, 62, { wall: '#fff7ed', shadow: '#fed7aa', cap: '#be123c', windows: 5, colorWindow: '#fecdd3' });
      ctx.fillStyle = '#be123c';
      ctx.fillRect(72, 58, 16, 40); ctx.fillRect(60, 70, 40, 16);
      sign(ctx, 'HOSP. UNIVERSITÁRIO', '#be123c');
      tree(ctx, 14, 130, 16); tree(ctx, 146, 130, 16);
    },
    srv_TheaterConvention(ctx) {
      baseLand(ctx, '#f5e8f7');
      box25d(ctx, 10, 62, 140, 54, 48, { wall: '#fdf4ff', shadow: '#f5d0fe', cap: '#a21caf', windows: 4, colorWindow: '#f0abfc' });
      ctx.fillStyle = '#701a75';
      ctx.beginPath(); ctx.moveTo(20, 62); ctx.lineTo(80, 34); ctx.lineTo(140, 62); ctx.closePath(); ctx.fill();
      sign(ctx, 'TEATRO', '#a21caf');
      tree(ctx, 16, 130, 16); tree(ctx, 144, 130, 16);
    },
    srv_WaterfrontPark(ctx) {
      baseLand(ctx, '#d9f0dc');
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, 104, 160, 56);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(0, 104, 160, 8);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(0, 92, 160, 12);
      tree(ctx, 28, 78, 22); tree(ctx, 80, 70, 26); tree(ctx, 132, 78, 22);
      sign(ctx, 'ORLA', '#15803d');
    },
    srv_RegionalAirport(ctx) {
      baseLand(ctx, '#e2e8f0');
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 108, 160, 34);
      ctx.fillStyle = '#f8fafc';
      for (let x = 8; x < 160; x += 28) ctx.fillRect(x, 122, 16, 5);
      box25d(ctx, 44, 58, 72, 48, 42, { wall: '#f1f5f9', shadow: '#cbd5e1', cap: '#334155', windows: 4, colorWindow: '#bae6fd' });
      ctx.fillStyle = '#334155';
      ctx.fillRect(128, 34, 8, 62);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(120, 26, 24, 14);
      sign(ctx, 'AEROPORTO', '#334155');
    },
  };
}
