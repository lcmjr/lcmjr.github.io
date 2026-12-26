// Sprites 2.5D de veículos (sedans, caminhão, ônibus, socorro) e pedestres para a folha de textura.

function carro(ctx, cor, teto, w = 96, h = 52) {
  const x = (160 - w) / 2;
  const y = (160 - h) / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 6, w, h, 12);
  ctx.fill();
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(x + 18, y + 7, w - 34, h - 14, 6);
  ctx.fill();
  ctx.fillStyle = teto;
  ctx.beginPath();
  ctx.roundRect(x + 28, y + 9, w - 54, h - 18, 5);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + w - 6, y + 8, 5, 10);
  ctx.fillRect(x + w - 6, y + h - 18, 5, 10);
}

export function desenhosVeiculos() {
  return {
    veh_sedan_0: (ctx) => carro(ctx, '#e2e8f0', '#cbd5e1'),
    veh_sedan_1: (ctx) => carro(ctx, '#ef4444', '#dc2626'),
    veh_sedan_2: (ctx) => carro(ctx, '#3b82f6', '#2563eb'),
    veh_sedan_3: (ctx) => carro(ctx, '#eab308', '#ca8a04'),
    veh_caminhao: (ctx) => {
      carro(ctx, '#f97316', '#ea580c', 120, 56);
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(22, 54, 72, 52);
      ctx.strokeStyle = '#475569';
      ctx.strokeRect(22, 54, 72, 52);
    },
    veh_onibus: (ctx) => carro(ctx, '#0284c7', '#e0f2fe', 132, 58),
    veh_ambulancia: (ctx) => {
      carro(ctx, '#f8fafc', '#ffffff', 108, 54);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(58, 66, 20, 6);
      ctx.fillRect(65, 59, 6, 20);
    },
    veh_policia: (ctx) => {
      carro(ctx, '#1e3a8a', '#f8fafc');
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(74, 58, 8, 18);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(74, 84, 8, 18);
    },
    veh_bombeiro: (ctx) => carro(ctx, '#b91c1c', '#dc2626', 122, 58),
  };
}
