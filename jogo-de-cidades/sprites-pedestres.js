// Pedestres com arquétipos de rua brasileira: silhueta e acessório contam
// quem é, mesmo de longe. Separado de sprites-veiculos.js pelo limite de
// 400 linhas por módulo (scripts/modules.mjs).

const CONTORNO = '#16202e';

function pedestre(ctx, p) {
  const { camisa, calca, cabelo, pele, passo = 4 } = p;
  const escala = p.escala ?? 1;
  ctx.save();
  // Criança menor sem sair do chão: escala a partir dos pés.
  ctx.translate(80, 134);
  ctx.scale(escala, escala);
  ctx.translate(-80, -134);

  ctx.fillStyle = 'rgba(10,16,22,0.28)';
  ctx.beginPath();
  ctx.ellipse(83, 137, 25, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = CONTORNO;
  const caixa = (x, y, w, h, r, cor) => {
    ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
    ctx.stroke();
  };

  // Atrás do corpo: cabelo longo, mochila, caixa térmica do entregador.
  if (p.cabeloEstilo === 'longo') caixa(52, 20, 56, 66, 20, cabelo);
  if (p.acessorio === 'mochila') caixa(46, 50, 68, 42, 12, p.acessorioCor);
  if (p.acessorio === 'caixa') {
    caixa(42, 38, 76, 58, 8, p.acessorioCor);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(42, 62, 76, 7);
  }

  // Pernas e sapatos com passada alternada; saia cobre o alto das pernas.
  const pernas = [
    { x: 63, dy: passo, sapatoX: 60 },
    { x: 83, dy: -passo, sapatoX: 83 },
  ];
  for (const { x, dy, sapatoX } of pernas) {
    caixa(x, 88, 14, 40 + dy, 6, p.saia ? pele : calca);
    caixa(sapatoX, 122 + dy, 17, 10, 4, p.sapato ?? '#1e293b');
  }
  if (p.saia) {
    ctx.fillStyle = p.saia;
    ctx.beginPath();
    ctx.moveTo(58, 76);
    ctx.lineTo(102, 76);
    ctx.lineTo(110, 108);
    ctx.lineTo(50, 108);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(54, 100, 52, 5);
  }

  // Braços: manga + mão, balançando contra o passo.
  for (const [bx, mx, dy] of [
    [43, 50, -passo * 0.7],
    [103, 110, passo * 0.7],
  ]) {
    caixa(bx, 53 + dy, 14, 32, 7, camisa);
    ctx.fillStyle = pele;
    ctx.beginPath();
    ctx.arc(mx, 88 + dy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Tronco com detalhe próprio: faixa, gravata, avental, bolso.
  caixa(56, 49, 48, 45, 12, camisa);
  if (p.detalhe === 'faixa') {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(56, 66, 48, 8);
  } else if (p.detalhe === 'gravata') {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(72, 50);
    ctx.lineTo(88, 50);
    ctx.lineTo(80, 68);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(77.5, 54, 5, 24);
  } else if (p.detalhe === 'cardiga') {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, 52);
    ctx.lineTo(80, 92);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    for (const by of [62, 74, 86]) {
      ctx.beginPath();
      ctx.arc(80, by, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.roundRect(62, 52, 36, 10, 5);
    ctx.fill();
  }
  if (p.acessorio === 'mochila') {
    // Alças da mochila sobre os ombros.
    ctx.fillStyle = p.acessorioCor;
    ctx.fillRect(60, 50, 8, 34);
    ctx.fillRect(92, 50, 8, 34);
  }

  // Cabeça e cabelo por estilo.
  ctx.fillStyle = pele;
  ctx.beginPath();
  ctx.arc(80, 33, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = cabelo;
  if (p.cabeloEstilo === 'cacheado') {
    for (const [cx, cy, r] of [
      [64, 26, 10],
      [80, 19, 12],
      [96, 26, 10],
      [68, 34, 8],
      [92, 34, 8],
    ]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p.cabeloEstilo === 'coque') {
    ctx.beginPath();
    ctx.arc(80, 30, 18, Math.PI * 0.95, Math.PI * 2.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(80, 13, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (p.cabeloEstilo === 'branco') {
    // Laterais brancas, topo ralo: o idoso se lê de longe.
    for (const cx of [65, 95]) {
      ctx.beginPath();
      ctx.arc(cx, 34, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(80, 27, 15, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineWidth = 5;
    ctx.strokeStyle = cabelo;
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = CONTORNO;
  } else if (p.cabeloEstilo !== 'bone' && p.cabeloEstilo !== 'chapeu') {
    ctx.beginPath();
    ctx.arc(80, 30, 18, Math.PI * 0.92, Math.PI * 2.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  if (p.cabeloEstilo === 'bone') {
    ctx.fillStyle = p.bone;
    ctx.beginPath();
    ctx.arc(80, 31, 18, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    caixa(86, 27, 26, 7, 3, p.bone); // aba para o lado do passo
  }
  if (p.cabeloEstilo === 'chapeu') {
    ctx.fillStyle = '#e7c873';
    ctx.beginPath();
    ctx.ellipse(80, 27, 27, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    caixa(64, 8, 32, 18, 8, '#e7c873');
    ctx.fillStyle = '#b45309';
    ctx.fillRect(64, 20, 32, 5);
  }

  // Acessório na mão: pasta, bengala, guarda-chuva fechado, sacola de mercado.
  if (p.acessorio === 'pasta') {
    caixa(104, 88, 30, 24, 4, '#7c4a21');
    ctx.strokeStyle = '#5b3413';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(119, 88, 8, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(115, 97, 8, 5);
  } else if (p.acessorio === 'bengala') {
    ctx.strokeStyle = '#7c4a21';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(112, 86);
    ctx.lineTo(118, 130);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(108, 84, 6, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();
  } else if (p.acessorio === 'guardaChuva') {
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(112, 80);
    ctx.lineTo(124, 128);
    ctx.stroke();
    ctx.fillStyle = '#7c3aed';
    ctx.beginPath();
    ctx.moveTo(110, 82);
    ctx.lineTo(120, 82);
    ctx.lineTo(126, 124);
    ctx.lineTo(122, 126);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = CONTORNO;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (p.acessorio === 'sacola') {
    caixa(102, 90, 28, 30, 3, '#f8fafc');
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(102, 90, 28, 8);
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(112, 88, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(122, 86, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Oito arquétipos de rua brasileira. Tons de pele e cabelos variados.
const PESSOAS = [
  // 0: boné e camisa verde com faixa amarela, bermuda.
  {
    camisa: '#16a34a', calca: '#1e3a8a', cabelo: '#18181b', pele: '#c68652',
    cabeloEstilo: 'bone', bone: '#dc2626', detalhe: 'faixa', sapato: '#f8fafc',
  },
  // 1: estudante de mochila, cabelo cacheado.
  {
    camisa: '#f59e0b', calca: '#334155', cabelo: '#241611', pele: '#8d5524',
    cabeloEstilo: 'cacheado', acessorio: 'mochila', acessorioCor: '#2563eb',
  },
  // 2: vestido e cabelo longo.
  {
    camisa: '#db2777', calca: '#db2777', cabelo: '#3f2618', pele: '#f1c29b',
    cabeloEstilo: 'longo', saia: '#db2777', sapato: '#7e22ce', acessorio: 'guardaChuva',
  },
  // 3: terno, gravata e pasta.
  {
    camisa: '#1f2937', calca: '#111827', cabelo: '#18181b', pele: '#e8b48a',
    detalhe: 'gravata', acessorio: 'pasta',
  },
  // 4: criança menor, de boné virado e camiseta listrada.
  {
    camisa: '#38bdf8', calca: '#dc2626', cabelo: '#3f2618', pele: '#f6d2b5',
    cabeloEstilo: 'bone', bone: '#facc15', detalhe: 'faixa', escala: 0.72,
    sapato: '#f8fafc',
  },
  // 5: idoso de cabelo branco, cardigã e bengala.
  {
    camisa: '#78716c', calca: '#57534e', cabelo: '#e7e5e4', pele: '#e8b48a',
    cabeloEstilo: 'branco', detalhe: 'cardiga', acessorio: 'bengala',
  },
  // 6: entregador com caixa térmica nas costas.
  {
    camisa: '#111827', calca: '#1f2937', cabelo: '#18181b', pele: '#6b4423',
    cabeloEstilo: 'bone', bone: '#111827', acessorio: 'caixa', acessorioCor: '#dc2626', sapato: '#f8fafc',
  },
  // 7: chapéu de palha e sacola de mercado.
  {
    camisa: '#0d9488', calca: '#7c4a21', cabelo: '#9a3412', pele: '#f1c29b',
    cabeloEstilo: 'chapeu', acessorio: 'sacola',
  },
];
export function montarPedestres(pessoas = PESSOAS) {
  const PEDESTRES = {};
  pessoas.forEach((pessoa, i) => {
    PEDESTRES[`ped_${i}`] = (ctx) => pedestre(ctx, { ...pessoa, passo: 5 });
    PEDESTRES[`ped_${i}_b`] = (ctx) => pedestre(ctx, { ...pessoa, passo: -5 });
  });
  return PEDESTRES;
}

