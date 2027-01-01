// Sprites 2.5D of wave-2 service options (2 × 2), same standard the
// sprites-services.js: baseLand + box25d + the readable sign/symbol.

function cross(ctx, cx, cy, r, color = '#dc2626') {
  ctx.fillStyle = color;
  ctx.fillRect(cx - r / 3, cy - r, (2 * r) / 3, 2 * r);
  ctx.fillRect(cx - r, cy - r / 3, 2 * r, (2 * r) / 3);
}

function star(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r;
    const [px, py] = [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}

export function drawingsServiceOptions({ box25d, tree, baseLand }) {
  return {
    srv_Daycare(ctx) {
      baseLand(ctx, '#a7d7a0');
      box25d(ctx, 24, 74, 112, 56, 30, { wall: '#fff7e0', shadow: '#e7d8ae', cap: '#f59e0b', windows: 4, colorWindow: '#bae6fd' });
      // Colored blocks and the small slide in the yard.
      for (const [x, c] of /** @type {[number, string][]} */ ([[36, '#ef4444'], [52, '#3b82f6'], [68, '#22c55e']])) {
        ctx.fillStyle = c; ctx.fillRect(x, 122, 13, 13);
      }
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(112, 116); ctx.lineTo(132, 136); ctx.stroke();
      tree(ctx, 128, 76, 13);
      // Sun sign.
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(80, 60, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(80 + Math.cos(a) * 16, 60 + Math.sin(a) * 16);
        ctx.lineTo(80 + Math.cos(a) * 22, 60 + Math.sin(a) * 22);
        ctx.stroke();
      }
    },
    srv_FamilyHealth(ctx) {
      baseLand(ctx, '#cbd5e1');
      box25d(ctx, 24, 74, 112, 56, 32, { wall: '#ecfdf5', shadow: '#bbf7d0', cap: '#059669', windows: 4, colorWindow: '#a7f3d0' });
      ctx.fillStyle = '#065f46';
      ctx.beginPath(); ctx.arc(80, 60, 17, 0, Math.PI * 2); ctx.fill();
      cross(ctx, 80, 60, 11, '#ffffff');
      // Two small team cars.
      for (const x of [38, 92]) {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x, 124, 34, 13);
        ctx.fillStyle = '#059669'; ctx.fillRect(x, 129, 34, 4);
        ctx.fillStyle = '#111827';
        ctx.beginPath(); ctx.arc(x + 8, 139, 5, 0, Math.PI * 2); ctx.arc(x + 26, 139, 5, 0, Math.PI * 2); ctx.fill();
      }
    },
    srv_Library(ctx) {
      baseLand(ctx, '#d6c9ae');
      box25d(ctx, 22, 72, 116, 58, 40, { wall: '#fef3c7', shadow: '#d6c38d', cap: '#92400e', windows: 5, colorWindow: '#fde68a' });
      // Open book sign.
      ctx.fillStyle = '#fffbeb'; ctx.fillRect(52, 48, 56, 26);
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2; ctx.strokeRect(52, 48, 56, 26);
      ctx.beginPath(); ctx.moveTo(80, 50); ctx.lineTo(80, 72); ctx.stroke();
      ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.6;
      for (const y of [56, 62, 68]) {
        ctx.beginPath(); ctx.moveTo(58, y); ctx.lineTo(74, y); ctx.moveTo(86, y); ctx.lineTo(102, y); ctx.stroke();
      }
      tree(ctx, 30, 132, 12); tree(ctx, 130, 132, 12);
    },
    srv_SportsCourt(ctx) {
      baseLand(ctx, '#94a3b8');
      ctx.fillStyle = '#2563eb'; ctx.fillRect(22, 58, 116, 84);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.strokeRect(28, 64, 104, 72);
      ctx.beginPath(); ctx.moveTo(80, 64); ctx.lineTo(80, 136); ctx.stroke();
      ctx.beginPath(); ctx.arc(80, 100, 16, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeRect(28, 84, 22, 32); ctx.strokeRect(110, 84, 22, 32);
      // Hoops.
      for (const x of [34, 126]) {
        ctx.strokeStyle = '#f97316'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x, 100, 7, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.arc(66, 88, 7, 0, Math.PI * 2); ctx.fill();
    },
    srv_StreetMarket(ctx) {
      baseLand(ctx, '#e8dcc0');
      // Striped stalls in two rows.
      for (const [x, y, c] of /** @type {[number, number, string][]} */ ([[28, 66, '#dc2626'], [66, 66, '#16a34a'], [104, 66, '#f59e0b'], [47, 106, '#2563eb'], [85, 106, '#9333ea']])) {
        ctx.fillStyle = '#92400e'; ctx.fillRect(x, y + 16, 32, 16);
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = i % 2 ? '#ffffff' : c;
          ctx.beginPath();
          ctx.moveTo(x - 3 + i * 9.5, y + 16); ctx.lineTo(x + 2 + i * 9.5, y);
          ctx.lineTo(x + 11.5 + i * 9.5, y); ctx.lineTo(x + 6.5 + i * 9.5, y + 16);
          ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = '#facc15'; ctx.fillRect(x + 4, y + 20, 24, 6);
      }
    },
    srv_TrafficGuard(ctx) {
      baseLand(ctx, '#94a3b8');
      box25d(ctx, 34, 76, 92, 52, 30, { wall: '#fef9c3', shadow: '#e7d8ae', cap: '#eab308', windows: 3, colorWindow: '#bae6fd' });
      // Traffic light sign.
      ctx.fillStyle = '#1f2937';
      ctx.beginPath(); ctx.roundRect(68, 34, 24, 44, 6); ctx.fill();
      for (const [y, c] of [[45, '#ef4444'], [56, '#f59e0b'], [67, '#22c55e']]) {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(80, y, 5, 0, Math.PI * 2); ctx.fill();
      }
      // Cones.
      for (const x of [36, 58, 102, 124]) {
        ctx.fillStyle = '#f97316';
        ctx.beginPath(); ctx.moveTo(x, 122); ctx.lineTo(x + 7, 140); ctx.lineTo(x - 7, 140); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 4, 132, 8, 3);
      }
    },
    srv_UrgentCare(ctx) {
      baseLand(ctx, '#cbd5e1');
      box25d(ctx, 20, 70, 120, 60, 48, { wall: '#ffffff', shadow: '#cbd5e1', cap: '#dc2626', windows: 6, bands: true, colorWindow: '#fecaca' });
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.roundRect(52, 34, 56, 26, 6); ctx.fill();
      cross(ctx, 80, 47, 10, '#ffffff');
      // Ambulance bay.
      ctx.fillStyle = '#ffffff'; ctx.fillRect(46, 120, 52, 16);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(46, 127, 52, 5);
      cross(ctx, 60, 128, 5);
      ctx.fillStyle = '#111827';
      ctx.beginPath(); ctx.arc(58, 138, 6, 0, Math.PI * 2); ctx.arc(88, 138, 6, 0, Math.PI * 2); ctx.fill();
    },
    srv_FullTimeSchool(ctx) {
      baseLand(ctx, '#699c58');
      box25d(ctx, 18, 70, 124, 60, 44, { wall: '#dbeafe', shadow: '#93c5fd', cap: '#1d4ed8', windows: 6, colorWindow: '#fef08a' });
      // Clock: the full day.
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(80, 52, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(80, 52, 16, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(80, 52); ctx.lineTo(80, 41); ctx.moveTo(80, 52); ctx.lineTo(89, 57); ctx.stroke();
      tree(ctx, 30, 136, 12); tree(ctx, 130, 136, 12);
    },
    srv_PoliceStation(ctx) {
      baseLand(ctx, '#94a3b8');
      box25d(ctx, 22, 72, 116, 58, 46, { wall: '#172554', shadow: '#0f172a', cap: '#1d4ed8', windows: 5, colorWindow: '#93c5fd' });
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath(); ctx.arc(80, 52, 17, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(80, 52, 17, 0, Math.PI * 2); ctx.stroke();
      star(ctx, 80, 52, 12, '#fbbf24');
      // Two patrol cars.
      for (const x of [32, 92]) {
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(x, 124, 38, 13);
        ctx.fillStyle = '#1d4ed8'; ctx.fillRect(x, 129, 38, 4);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(x + 12, 118, 7, 6);
        ctx.fillStyle = '#2563eb'; ctx.fillRect(x + 19, 118, 7, 6);
        ctx.fillStyle = '#111827';
        ctx.beginPath(); ctx.arc(x + 9, 139, 5, 0, Math.PI * 2); ctx.arc(x + 29, 139, 5, 0, Math.PI * 2); ctx.fill();
      }
    },
    srv_CivilDefense(ctx) {
      baseLand(ctx, '#94a3b8');
      box25d(ctx, 24, 74, 112, 56, 36, { wall: '#fff7ed', shadow: '#fed7aa', cap: '#ea580c', windows: 4, colorWindow: '#ffedd5' });
      // Shield sign.
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(80, 32); ctx.lineTo(98, 40); ctx.lineTo(98, 58);
      ctx.quadraticCurveTo(98, 74, 80, 82); ctx.quadraticCurveTo(62, 74, 62, 58);
      ctx.lineTo(62, 40); ctx.closePath(); ctx.fill();
      cross(ctx, 80, 57, 11, '#ffffff');
      ctx.fillStyle = '#c2410c'; ctx.fillRect(40, 122, 80, 12);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(40, 127, 80, 3);
    },
    srv_CulturalCenter(ctx) {
      baseLand(ctx, '#d6c9ae');
      box25d(ctx, 20, 72, 120, 58, 42, { wall: '#fae8ff', shadow: '#e9d5ff', cap: '#9333ea', windows: 5, colorWindow: '#f5d0fe' });
      // Stage curtain and masks.
      ctx.fillStyle = '#7e22ce'; ctx.fillRect(48, 40, 64, 30);
      ctx.fillStyle = '#a855f7';
      for (let i = 0; i < 6; i++) ctx.fillRect(50 + i * 10.5, 40, 5, 30);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(70, 55, 9, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(90, 55, 9, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#581c87';
      ctx.beginPath(); ctx.arc(67, 52, 1.8, 0, Math.PI * 2); ctx.arc(73, 52, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(87, 52, 1.8, 0, Math.PI * 2); ctx.arc(93, 52, 1.8, 0, Math.PI * 2); ctx.fill();
      tree(ctx, 30, 134, 12); tree(ctx, 130, 134, 12);
    },
    srv_GymPool(ctx) {
      baseLand(ctx, '#a7d7a0');
      box25d(ctx, 20, 66, 74, 52, 38, { wall: '#ecfeff', shadow: '#a5f3fc', cap: '#0891b2', windows: 4, colorWindow: '#cffafe' });
      // Pool with lanes.
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath(); ctx.roundRect(96, 78, 46, 62, 8); ctx.fill();
      ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
      for (const x of [107, 119, 131]) {
        ctx.beginPath(); ctx.moveTo(x, 82); ctx.lineTo(x, 136); ctx.stroke();
      }
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.arc(57, 50, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(57, 50, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(44, 50); ctx.lineTo(70, 50); ctx.moveTo(57, 37); ctx.lineTo(57, 63); ctx.stroke();
    },
  };
}
