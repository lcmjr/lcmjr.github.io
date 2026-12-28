// Sprites 2.5D of wave-4 transport options, same standard the sprites-environment.js.
export function drawingsTransport({ box25d, tree, baseLand }) {
  const station = (cap, sign, glyph) => (ctx) => {
    baseLand(ctx, '#d8d3c3');
    box25d(ctx, 18, 70, 124, 58, 34, { wall: '#f5f0e6', shadow: '#d8cfb8', cap, windows: 5, colorWindow: '#bae6fd' });
    ctx.fillStyle = sign;
    ctx.fillRect(58, 82, 44, 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(glyph, 80, 97);
    tree(ctx, 14, 122, 18); tree(ctx, 142, 122, 18);
  };
  return {
    srv_RegulatedVan: station('#f59e0b', '#92400e', 'VAN'),
    srv_BikeParking(ctx) {
      baseLand(ctx, '#b7d7a8');
      box25d(ctx, 30, 78, 100, 48, 26, { wall: '#e7f3df', shadow: '#c4d8b4', cap: '#16a34a', windows: 3, colorWindow: '#14532d' });
      ctx.strokeStyle = '#14532d'; ctx.lineWidth = 4;
      for (const x of [52, 80, 108]) {
        ctx.beginPath(); ctx.arc(x - 9, 118, 8, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(x + 9, 118, 8, 0, Math.PI * 2); ctx.stroke();
      }
      tree(ctx, 16, 120, 20); tree(ctx, 140, 120, 20);
    },
    srv_NeighborhoodTerminal: station('#2563eb', '#1e3a8a', 'TERM'),
    srv_BrtStation: station('#dc2626', '#7f1d1d', 'BRT'),
    srv_PassengerStation: station('#7c3aed', '#4c1d95', 'TREM'),
  };
}
