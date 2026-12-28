// Sprite 2.5D of the housing social / collective effort, same standard of the too much services.
export function drawingsHousing({ box25d, tree, baseLand }) {
  return {
    srv_SocialHousing(ctx) {
      baseLand(ctx, '#cfe3c0');
      // Two warm low blocks around the shared courtyard: collective effort, not tower.
      box25d(ctx, 16, 62, 58, 52, 40, { wall: '#f7e8c9', shadow: '#e3cf9f', cap: '#c05621', windows: 3, colorWindow: '#fef3c7' });
      box25d(ctx, 86, 62, 58, 52, 40, { wall: '#fdeeda', shadow: '#ecd9b8', cap: '#9c4221', windows: 3, colorWindow: '#fef3c7' });
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(70, 96, 20, 14);
      ctx.fillStyle = '#7c2d12';
      ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('MUTIRÃO', 80, 106);
      tree(ctx, 14, 128, 18); tree(ctx, 146, 128, 18); tree(ctx, 80, 132, 16);
    },
  };
}
