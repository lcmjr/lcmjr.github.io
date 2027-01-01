// Sprites 2.5D of infraestrutura: power, water, sewage and waste.
import { stripedChimney, silo, tank, sign } from './sprites-industry.js?v=4f41149';

export function drawingsInfra({ box25d, tree, baseLand }) {
  return {
    srv_power(ctx) {
      baseLand(ctx, '#57534e');
      box25d(ctx, 20, 74, 74, 56, 36, { wall: '#78716c', shadow: '#44403c', cap: '#ea580c', windows: 3 });
      silo(ctx, 118, 74, 18, '#d6d3d1');
      silo(ctx, 118, 110, 18, '#d6d3d1');
    },
    srv_wind(ctx) {
      baseLand(ctx, '#56874a');
      // Turbina of up: three pas in return of cubo, shadow deslocada.
      ctx.strokeStyle = 'rgba(8,16,10,0.28)';
      ctx.lineWidth = 9; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 3 + 0.5;
        ctx.beginPath(); ctx.moveTo(86, 98);
        ctx.lineTo(86 + Math.cos(a) * 46, 98 + Math.sin(a) * 46); ctx.stroke();
      }
      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 8;
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 3 + 0.5;
        ctx.beginPath(); ctx.moveTo(80, 92);
        ctx.lineTo(80 + Math.cos(a) * 48, 92 + Math.sin(a) * 48); ctx.stroke();
      }
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.arc(80, 92, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(80, 92, 11, 0, Math.PI * 2); ctx.stroke();
      tree(ctx, 32, 128, 13);
      tree(ctx, 130, 128, 12);
    },
    srv_water(ctx) {
      baseLand(ctx, '#64748b');
      // Estacao of treatment: two decantadores with passarela and pipes.
      for (const [cx, cy, r] of [[52, 84, 30], [110, 104, 24]]) {
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0ea5e9';
        ctx.beginPath(); ctx.arc(cx, cy, r - 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.32, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
        ctx.fillStyle = '#334155';
        ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(76, 96); ctx.lineTo(92, 100); ctx.stroke();
      box25d(ctx, 96, 62, 44, 30, 18, { wall: '#f0f9ff', shadow: '#bae6fd', cap: '#0369a1', windows: 2 });
    },
    srv_waste(ctx) {
      baseLand(ctx, '#6b5e47');
      box25d(ctx, 22, 68, 104, 52, 30, { wall: '#78716c', shadow: '#57534e', cap: '#4d7c0f', windows: 3 });
      // Conteineres coloridos in patio.
      for (const [x, c] of /** @type {[number, string][]} */ ([[30, '#65a30d'], [62, '#78716c'], [94, '#a16207']])) {
        ctx.fillStyle = c; ctx.fillRect(x, 116, 26, 16);
        ctx.strokeStyle = 'rgba(30,20,16,0.5)'; ctx.lineWidth = 1.4;
        ctx.strokeRect(x, 116, 26, 16);
        ctx.beginPath(); ctx.moveTo(x + 3, 116); ctx.lineTo(x + 3, 132);
        ctx.moveTo(x + 23, 116); ctx.lineTo(x + 23, 132); ctx.stroke();
      }
    },
    srv_recycling(ctx) {
      baseLand(ctx, '#4b6b57');
      box25d(ctx, 20, 66, 120, 50, 30, { wall: '#e2e8f0', shadow: '#94a3b8', cap: '#16a34a', windows: 3, colorWindow: '#bbf7d0' });
      // Conteineres of collection seletiva with simbolo of recycling.
      const colors = ['#2563eb', '#dc2626', '#16a34a', '#facc15', '#92400e'];
      colors.forEach((c, i) => {
        const x = 26 + i * 23;
        ctx.fillStyle = c; ctx.fillRect(x, 112, 19, 24);
        ctx.strokeStyle = 'rgba(30,20,16,0.5)'; ctx.lineWidth = 1.4;
        ctx.strokeRect(x, 112, 19, 24);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = -Math.PI / 2 + (k * Math.PI * 2) / 3;
          ctx.moveTo(x + 9.5 + Math.cos(a) * 5.5, 124 + Math.sin(a) * 5.5);
          ctx.arc(x + 9.5, 124, 5.5, a, a + 1.5);
        }
        ctx.stroke();
      });
      sign(ctx, 80, 58, '#16a34a', '♻');
    },
    srv_coal(ctx) {
      baseLand(ctx, '#4a4238'); box25d(ctx, 18, 74, 84, 56, 38, { wall: '#57534e', shadow: '#292524', cap: '#1c1917', windows: 3, colorWindow: '#facc15' }); stripedChimney(ctx, 116, 90, 62);
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(52, 132, 16, 0, Math.PI * 2); ctx.arc(84, 134, 13, 0, Math.PI * 2); ctx.fill();
    },
    srv_substation(ctx) {
      baseLand(ctx, '#6b7280');
      for (const [x, y] of [[30, 66], [66, 66], [102, 66], [48, 104], [84, 104]]) {
      box25d(ctx, x, y, 26, 24, 16, { wall: '#9ca3af', shadow: '#6b7280', cap: '#4b5563', windows: 0 }); ctx.fillStyle = '#facc15'; ctx.fillRect(x + 11, y - 22, 4, 8);
      }
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, 58); ctx.lineTo(140, 58); ctx.moveTo(20, 96); ctx.lineTo(140, 96); ctx.stroke();
    },
    srv_intake(ctx) {
      baseLand(ctx, '#5b7a6e');
      // River the right and three pipes of intake entrando in house of pumps.
      ctx.fillStyle = '#0ea5e9'; ctx.fillRect(116, 48, 34, 100);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5;
      for (const y of [66, 92, 118]) {
        ctx.beginPath(); ctx.moveTo(120, y); ctx.quadraticCurveTo(132, y - 5, 146, y); ctx.stroke();
      }
      box25d(ctx, 16, 74, 66, 54, 30, { wall: '#ccfbf1', shadow: '#5eead4', cap: '#0f766e', windows: 3 });
      ctx.fillStyle = '#475569';
      for (const y of [70, 94, 118]) ctx.fillRect(80, y, 42, 10);
      ctx.fillStyle = '#94a3b8';
      for (const y of [70, 94, 118]) ctx.fillRect(80, y, 42, 3.5);
    },
    srv_reservoir(ctx) {
      baseLand(ctx, '#64748b');
      // Box d'water large with tampa conica, stairs and pipe of output.
      tank(ctx, 58, 92, 36, '#0284c7');
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.5;
      for (const r of [26, 17]) {
        ctx.beginPath(); ctx.arc(58, 92, r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.arc(58, 92, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(88, 74); ctx.lineTo(88, 112); ctx.stroke();
      for (let y = 78; y <= 108; y += 7) {
        ctx.beginPath(); ctx.moveTo(84, y); ctx.lineTo(92, y); ctx.stroke();
      }
      tank(ctx, 118, 112, 22, '#38bdf8');
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(90, 104); ctx.lineTo(100, 108); ctx.stroke();
      box25d(ctx, 100, 62, 42, 28, 16, { wall: '#f0f9ff', shadow: '#bae6fd', cap: '#0369a1', windows: 2 });
    },
    srv_Discharge(ctx) {
      baseLand(ctx, '#5b7a6e');
      box25d(ctx, 18, 72, 62, 52, 28, { wall: '#d6c3a3', shadow: '#a98f68', cap: '#6d4c1d', windows: 2 });
      // Pipe thick saindo pro river, with the water of river the right.
      ctx.fillStyle = '#0ea5e9'; ctx.fillRect(122, 48, 28, 100);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5;
      for (const y of [66, 92, 118]) {
        ctx.beginPath(); ctx.moveTo(126, y); ctx.quadraticCurveTo(136, y - 5, 146, y); ctx.stroke();
      }
      ctx.fillStyle = '#475569'; ctx.fillRect(78, 90, 48, 15);
      ctx.fillStyle = '#64748b'; ctx.fillRect(78, 90, 48, 5);
      ctx.fillStyle = '#8d6e3f';
      ctx.beginPath(); ctx.ellipse(132, 98, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
    },
    srv_Treatment(ctx) {
      baseLand(ctx, '#5e7a5a'); tank(ctx, 48, 82, 26, '#8d6e3f'); tank(ctx, 104, 82, 26, '#38bdf8');
      box25d(ctx, 44, 116, 72, 26, 18, { wall: '#e7f5e9', shadow: '#a7c4a0', cap: '#3d6b3a', windows: 3 });
    },
    srv_upkeep(ctx) {
      baseLand(ctx, '#5f6b6e');
      box25d(ctx, 18, 70, 82, 54, 30, { wall: '#cffafe', shadow: '#67e8f9', cap: '#00838f', windows: 3 });
      // Patio of pipes empilhados and sign of tool.
      ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (const y of [76, 92, 108]) {
        ctx.beginPath(); ctx.moveTo(108, y); ctx.lineTo(142, y); ctx.stroke();
      }
      sign(ctx, 58, 52, '#f9a825', '⚙');
    },
    srv_landfill(ctx) {
      // Landfill sanitario as it and: hill in degraus. Each degrau has
      // top and face side; the top already is gramado and closed, the front
      // active receives the waste, and the ramp rises with the truck.
      baseLand(ctx, '#5d6b4a');
      /** @type {[number, number, number, number, number, string, string][]} */
      const degraus = [
        // x, y, w, d, height of face, color of top, color of face
        [16, 78, 128, 52, 14, '#8a7a4a', '#6b5e3a'],
        [28, 62, 104, 42, 13, '#7d8f4e', '#5d6b3a'],
        [42, 48, 76, 32, 12, '#6da34a', '#4e7a36'],
      ];
      for (const [x, y, w, d, h, topo, face] of degraus) {
        ctx.fillStyle = 'rgba(10,16,22,0.25)';
        ctx.fillRect(x + 5, y + h + 4, w, d);
        ctx.fillStyle = face;
        ctx.fillRect(x, y + d, w, h);
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        for (let gx = x + 10; gx < x + w - 4; gx += 14) ctx.fillRect(gx, y + d, 5, h);
        ctx.fillStyle = topo;
        ctx.fillRect(x, y, w, d);
        ctx.strokeStyle = 'rgba(40,34,18,0.55)'; ctx.lineWidth = 1.8;
        ctx.strokeRect(x, y, w, d);
        ctx.strokeRect(x, y + d, w, h);
      }
      // Pocos of gas in top gramado.
      for (const [x, y] of [[58, 58], [84, 54], [104, 62]]) {
        ctx.fillStyle = '#475569'; ctx.fillRect(x - 2, y - 6, 4, 10);
        ctx.fillStyle = '#f97316';
        ctx.beginPath(); ctx.ellipse(x, y - 9, 3.4, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Front active: waste colorful sendo compactado in degrau of low.
      const waste = ['#f8fafc', '#2563eb', '#dc2626', '#facc15', '#e2e8f0', '#16a34a', '#f8fafc', '#94a3b8'];
      waste.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(24 + (i % 4) * 13, 88 + Math.floor(i / 4) * 12, 8, 6);
      });
      // Rampa of land subindo by the right, with truck in it.
      ctx.fillStyle = '#a08A5e';
      ctx.beginPath();
      ctx.moveTo(104, 140); ctx.lineTo(144, 140); ctx.lineTo(132, 82); ctx.lineTo(112, 82);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(90,72,40,0.6)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save();
      ctx.translate(120, 114); ctx.rotate(-0.30); ctx.scale(0.82, 0.82);
      ctx.fillStyle = '#365314';
      ctx.beginPath(); ctx.roundRect(-22, -8, 34, 16, 3); ctx.fill();
      ctx.fillStyle = '#4d7c0f'; ctx.fillRect(-19, -5, 26, 10);
      ctx.fillStyle = '#1c1917';
      ctx.beginPath(); ctx.roundRect(12, -7, 13, 14, 3); ctx.fill();
      ctx.fillStyle = '#7dd3fc'; ctx.fillRect(19, -4, 5, 8);
      ctx.fillStyle = '#111827';
      for (const [x, y] of [[-14, -10], [-14, 10], [6, -10], [6, 10], [18, -10], [18, 10]]) {
        ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // Lagoa of leachate in pe of hill.
      ctx.fillStyle = '#3f6212';
      ctx.beginPath(); ctx.ellipse(42, 134, 22, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(190,242,100,0.5)';
      ctx.beginPath(); ctx.ellipse(36, 131, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    },
    srv_incinerator(ctx) {
      baseLand(ctx, '#5c4a42'); box25d(ctx, 20, 74, 82, 56, 36, { wall: '#e7ddd5', shadow: '#b8a294', cap: '#b03A2e', windows: 3, colorWindow: '#fb923c' }); stripedChimney(ctx, 118, 90, 64);
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(60, 118, 10, 0, Math.PI * 2); ctx.fill();
    },
  };
}
