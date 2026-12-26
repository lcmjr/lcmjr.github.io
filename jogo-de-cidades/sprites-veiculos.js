// Sprites 2.5D de veículos em orientação horizontal (L/O) e vertical (_v, N/S).

function carro(ctx, cor, teto, w = 96, h = 52) {
  const x = (160 - w) / 2;
  const y = (160 - h) / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 6, w, h, 12);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  for (const rx of [x + 14, x + w - 28]) {
    ctx.fillRect(rx, y - 3, 14, 5);
    ctx.fillRect(rx, y + h - 2, 14, 5);
  }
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
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 1, y + 9, 4, 9);
  ctx.fillRect(x + 1, y + h - 18, 4, 9);
}

function vertical(fn) {
  return (ctx) => {
    ctx.save();
    ctx.translate(80, 80);
    ctx.rotate(Math.PI / 2);
    ctx.translate(-80, -80);
    fn(ctx);
    ctx.restore();
  };
}

const BASE = {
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

function pedestre(ctx, { camisa, calca, cabelo, pele, passo = 4 }) {
  // Sombra suave no chão sob os pés
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(80, 136, 24, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const contorno = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = contorno;

  // Pernas e sapatos com leve passada
  const pernas = [
    { x: 63, dy: passo, sapatoX: 61 },
    { x: 83, dy: -passo, sapatoX: 83 },
  ];
  for (const { x, dy, sapatoX } of pernas) {
    ctx.fillStyle = calca;
    ctx.beginPath();
    ctx.roundRect(x, 90, 14, 38 + dy, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(sapatoX, 121 + dy, 16, 10, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Braços laterais (manga + mão)
  for (const [bx, mx] of [[44, 51], [102, 109]]) {
    ctx.fillStyle = camisa;
    ctx.beginPath();
    ctx.roundRect(bx, 53, 14, 32, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pele;
    ctx.beginPath();
    ctx.arc(mx, 87, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Tronco colorido com destaque de gola
  ctx.fillStyle = camisa;
  ctx.beginPath();
  ctx.roundRect(56, 49, 48, 45, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.roundRect(62, 52, 36, 10, 5);
  ctx.fill();

  // Cabeça e cabelo
  ctx.fillStyle = pele;
  ctx.beginPath();
  ctx.arc(80, 33, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = cabelo;
  ctx.beginPath();
  ctx.arc(80, 30, 18, Math.PI * 0.92, Math.PI * 2.08);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

const PEDESTRES = {
  ped_0: (ctx) => pedestre(ctx, { camisa: '#dc2626', calca: '#1e3a8a', cabelo: '#3f2618', pele: '#f1c29b', passo: 4 }),
  ped_1: (ctx) => pedestre(ctx, { camisa: '#2563eb', calca: '#a16207', cabelo: '#d97706', pele: '#f6d2b5', passo: -4 }),
  ped_2: (ctx) => pedestre(ctx, { camisa: '#16a34a', calca: '#334155', cabelo: '#18181b', pele: '#c68652', passo: 3 }),
  ped_3: (ctx) => pedestre(ctx, { camisa: '#eab308', calca: '#1e293b', cabelo: '#9a3412', pele: '#e8b48a', passo: -3 }),
};

export function desenhosVeiculos() {
  const todos = {};
  for (const [nome, fn] of Object.entries(BASE)) {
    todos[nome] = fn;
    todos[`${nome}_v`] = vertical(fn);
  }
  for (const [nome, fn] of Object.entries(PEDESTRES)) {
    todos[nome] = fn;
  }
  return todos;
}
