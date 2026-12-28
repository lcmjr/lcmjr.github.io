// Sprites 2.5D of wave-3 options, same standard the sprites-service-options.js.
export function drawingsEnvironment({ box25d, tree, baseLand }) {
  return {
    srv_EcoPoint(ctx) {
      baseLand(ctx, '#b7d7a8');
      box25d(ctx, 24, 74, 112, 56, 32, { wall: '#f5f0e6', shadow: '#d8cfb8', cap: '#16a34a', windows: 4, colorWindow: '#bae6fd' });
      ctx.fillStyle = '#14532d';
      ctx.fillRect(64, 84, 32, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('♻', 80, 98);
      tree(ctx, 18, 118, 22); tree(ctx, 138, 122, 18);
    },
    srv_Solar(ctx) {
      baseLand(ctx, '#e7d8a8');
      box25d(ctx, 24, 74, 112, 56, 32, { wall: '#f5f0e6', shadow: '#d8cfb8', cap: '#1d4ed8', windows: 4, colorWindow: '#bae6fd' });
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(64, 84, 32, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('☀', 80, 98);
      tree(ctx, 18, 118, 22); tree(ctx, 138, 122, 18);
    },
    srv_Composting(ctx) {
      baseLand(ctx, '#b7d7a8');
      box25d(ctx, 24, 74, 112, 56, 32, { wall: '#f5f0e6', shadow: '#d8cfb8', cap: '#65a30d', windows: 4, colorWindow: '#bae6fd' });
      ctx.fillStyle = '#3f6212';
      ctx.fillRect(64, 84, 32, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🍂', 80, 98);
      tree(ctx, 18, 118, 22); tree(ctx, 138, 122, 18);
    },
    srv_Drainage(ctx) {
      baseLand(ctx, '#a8c8d8');
      box25d(ctx, 24, 74, 112, 56, 32, { wall: '#f5f0e6', shadow: '#d8cfb8', cap: '#0284c7', windows: 4, colorWindow: '#bae6fd' });
      ctx.fillStyle = '#075985';
      ctx.fillRect(64, 84, 32, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('≋', 80, 98);
      tree(ctx, 18, 118, 22); tree(ctx, 138, 122, 18);
    },
    srv_Battery(ctx) {
      baseLand(ctx, '#b7d7a8');
      box25d(ctx, 24, 74, 112, 56, 32, { wall: '#f5f0e6', shadow: '#d8cfb8', cap: '#7c3aed', windows: 4, colorWindow: '#bae6fd' });
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(64, 84, 32, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('▮▮', 80, 98);
      tree(ctx, 18, 118, 22); tree(ctx, 138, 122, 18);
    },
    srv_TransferStation(ctx) {
      baseLand(ctx, '#b7d7a8');
      box25d(ctx, 24, 74, 112, 56, 32, { wall: '#f5f0e6', shadow: '#d8cfb8', cap: '#57534e', windows: 4, colorWindow: '#bae6fd' });
      ctx.fillStyle = '#292524';
      ctx.fillRect(64, 84, 32, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⇄', 80, 98);
      tree(ctx, 18, 118, 22); tree(ctx, 138, 122, 18);
    },
    srv_SmartGrid(ctx) {
      baseLand(ctx, '#b7d7a8');
      box25d(ctx, 24, 74, 112, 56, 32, { wall: '#f5f0e6', shadow: '#d8cfb8', cap: '#0891b2', windows: 4, colorWindow: '#bae6fd' });
      ctx.fillStyle = '#155e75';
      ctx.fillRect(64, 84, 32, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⌁', 80, 98);
      tree(ctx, 18, 118, 22); tree(ctx, 138, 122, 18);
    },
  };
}
