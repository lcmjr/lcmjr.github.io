// Sprites de veículos em TOP-DOWN limpo (frente para leste; oeste é espelho
// no motor, sul `_s` e norte `_n` são o mesmo desenho girado 90°, sem
// distorção) e pedestres com arquétipos. A vista 2.5D em três quartos foi
// reprovada pelo Luiz ("mega distorcidos") em 2026-12-26: carro se lê de
// cima, na proporção da escala única (carro 4,4 × 1,8 m). Personalidade de
// rua brasileira: táxi com luminoso, carro de aplicativo, fusca raro,
// picape com carga, frota caracterizada. Tudo procedural, célula de 160 px.

import { montarPedestres } from './sprites-pedestres.js?v=e9a6aa2';

const VIDRO = '#22344a';
const BRILHO = 'rgba(186,230,253,0.55)';
const CONTORNO = '#16202e';

// Veículo top-down: comprimento `w` e largura `h` na proporção real da
// escala. `cabine` desloca a cabine (hatch recuada, picape na frente).
// `extra`: tetoSolar, faixa, luminoso, adesivo, carga, detalhe (frota).
function carro(ctx, cor, teto, w = 96, h = 40, cabine = 0, extra = {}, vista = 'lateral') {
  if (vista !== 'lateral') {
    // Sul: frente para baixo; norte: frente para cima. Mesmo desenho girado.
    ctx.save();
    ctx.translate(80, 80);
    ctx.rotate(vista === 'frente' ? Math.PI / 2 : -Math.PI / 2);
    ctx.translate(-80, -80);
    carro(ctx, cor, teto, w, h, cabine, extra, 'lateral');
    ctx.restore();
    return;
  }
  const x = (160 - w) / 2;
  const y = (160 - h) / 2;
  const caixaAlta = ['onibus', 'caminhao', 'lixo', 'ambulancia', 'rabecao', 'bombeiro'].includes(
    extra.detalhe,
  );
  const caixa = (cx, cy, cw, ch, r, preenchimento) => {
    ctx.fillStyle = preenchimento;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, r);
    ctx.fill();
    ctx.strokeStyle = CONTORNO;
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  // Sombra discreta, deslocada para sudeste.
  ctx.fillStyle = 'rgba(10,16,22,0.25)';
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 4, w, h, h * 0.32);
  ctx.fill();

  // Rodas: quatro, espiando nas laterais, com calota.
  for (const rx of [x + w * 0.16, x + w * 0.76]) {
    for (const ry of [y - 3, y + h - 6]) {
      caixa(rx, ry, w * 0.13, 9, 3, '#11161d');
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(rx + w * 0.04, ry + 2.5, w * 0.05, 4);
    }
  }

  // Carroceria: cor cheia com brilho no centro (luz de cima). Sem gradiente:
  // o atlas de software da validação visual não reproduz createLinearGradient.
  caixa(x, y, w, h, h * 0.3, cor);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.roundRect(x + 4, y + h * 0.32, w - 8, h * 0.36, h * 0.18);
  ctx.fill();

  // Faróis na frente (leste) e lanternas atrás (oeste).
  for (const ly of [y + 3, y + h - 10]) {
    caixa(x + w - 7, ly, 6, 7, 2, '#fef9c3');
    caixa(x + 1, ly, 5, 7, 2, '#dc2626');
  }
  if (extra.faixa) {
    // Faixa lateral dos dois lados (táxi).
    ctx.fillStyle = extra.faixa;
    ctx.fillRect(x + 6, y + 2, w - 14, 4);
    ctx.fillRect(x + 6, y + h - 6, w - 14, 4);
  }

  if (caixaAlta) {
    detalheTopo(ctx, extra.detalhe, { x, y, w, h, cor, teto, caixa });
    return;
  }

  // Cabine: para-brisa, teto, vidro traseiro e vidros laterais.
  const cabX = x + w * 0.34 + cabine * 0.55; // início do teto
  const cabFim = x + w * 0.68 + cabine * 0.35; // fim do teto
  const margem = h * 0.14;
  // Para-brisa inclinado (trapézio) e vidro traseiro.
  ctx.fillStyle = VIDRO;
  ctx.beginPath();
  ctx.moveTo(cabFim, y + margem);
  ctx.lineTo(cabFim + w * 0.1, y + margem + 4);
  ctx.lineTo(cabFim + w * 0.1, y + h - margem - 4);
  ctx.lineTo(cabFim, y + h - margem);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = CONTORNO;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = BRILHO;
  ctx.fillRect(cabFim + 2, y + margem + 3, 3, h - margem * 2 - 6);
  if (cabine <= 0) {
    ctx.fillStyle = VIDRO;
    ctx.beginPath();
    ctx.moveTo(cabX, y + margem);
    ctx.lineTo(cabX - w * 0.08, y + margem + 4);
    ctx.lineTo(cabX - w * 0.08, y + h - margem - 4);
    ctx.lineTo(cabX, y + h - margem);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Teto e vidros laterais.
  caixa(cabX, y + margem, cabFim - cabX, h - margem * 2, 6, teto);
  ctx.fillStyle = VIDRO;
  ctx.fillRect(cabX + 3, y + margem - 2, cabFim - cabX - 6, 4);
  ctx.fillRect(cabX + 3, y + h - margem - 2, cabFim - cabX - 6, 4);
  // Coluna central e espelhos.
  ctx.fillStyle = cor;
  ctx.fillRect((cabX + cabFim) / 2 - 2, y + margem - 2, 4, h - margem * 2 + 4);
  for (const my of [y - 2, y + h - 3]) caixa(cabFim + 2, my, 7, 5, 2, teto);
  if (extra.tetoSolar) caixa(cabX + 6, y + h * 0.3, cabFim - cabX - 12, h * 0.4, 3, VIDRO);
  if (extra.luminoso) {
    caixa((cabX + cabFim) / 2 - 11, 80 - 6, 22, 12, 3, '#facc15');
    ctx.fillStyle = '#713f12';
    ctx.fillRect((cabX + cabFim) / 2 - 7, 80 - 2, 14, 4);
  }
  if (extra.adesivo) {
    // Adesivo do aplicativo no canto do para-brisa.
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(cabFim + w * 0.07, y + margem + 6, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = CONTORNO;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  if (cabine > 0) {
    // Caçamba da picape atrás da cabine, com frisos e carga.
    caixa(x + 5, y + 5, cabX - x - 12, h - 10, 3, '#2b3644');
    ctx.strokeStyle = 'rgba(148,163,184,0.5)';
    ctx.lineWidth = 2;
    for (let lx = x + 12; lx < cabX - 12; lx += 9) {
      ctx.beginPath();
      ctx.moveTo(lx, y + 7);
      ctx.lineTo(lx, y + h - 7);
      ctx.stroke();
    }
    if (extra.carga) {
      caixa(x + 9, y + 8, 22, h - 16, 2, '#b45309');
      caixa(x + 14, y + 12, 15, h - 24, 2, '#d97706');
    }
  }
  detalheTopo(ctx, extra.detalhe, { x, y, w, h, cor, teto, caixa, cabX, cabFim });
}

// Detalhes de frota vistos de cima: o teto conta quem é.
function detalheTopo(ctx, detalhe, g) {
  const { x, y, w, h, caixa } = g;
  if (!detalhe) return;
  if (detalhe === 'ambulancia') {
    // Baú branco, para-brisa na frente e cruz vermelha no teto.
    caixa(x + w * 0.78, y + 4, w * 0.16, h - 8, 3, VIDRO);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(x + 8, 80 - 4, w * 0.6, 8);
    ctx.fillRect(x + w * 0.3, 80 - 13, 9, 26);
    ctx.fillRect(x + w * 0.3 - 8, 80 - 4, 25, 8);
  } else if (detalhe === 'policia') {
    // Teto branco com distintivo e faixa azul nas laterais.
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 6, y + 2, w - 14, 4);
    ctx.fillRect(x + 6, y + h - 6, w - 14, 4);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc((g.cabX + g.cabFim) / 2, 80, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = CONTORNO;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (detalhe === 'bombeiro') {
    // Escada no centro do teto e compartimentos nas laterais.
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 3;
    for (const ly of [80 - 6, 80 + 6]) {
      ctx.beginPath();
      ctx.moveTo(x + 10, ly);
      ctx.lineTo(x + w * 0.72, ly);
      ctx.stroke();
    }
    ctx.lineWidth = 2;
    for (let lx = x + 16; lx < x + w * 0.72; lx += 11) {
      ctx.beginPath();
      ctx.moveTo(lx, 80 - 6);
      ctx.lineTo(lx, 80 + 6);
      ctx.stroke();
    }
    caixa(x + w * 0.8, y + 4, w * 0.14, h - 8, 3, VIDRO);
    ctx.strokeStyle = 'rgba(254,226,226,0.8)';
    for (const cx of [x + 10, x + 34, x + 58]) {
      ctx.strokeRect(cx, y + 4, 20, 8);
      ctx.strokeRect(cx, y + h - 12, 20, 8);
    }
  } else if (detalhe === 'onibus') {
    // Teto neutro (o motor tinge com a cor da linha), ar-condicionado,
    // para-brisa, letreiro de destino e porta dupla na lateral sul.
    caixa(x + w * 0.3, 80 - h * 0.22, w * 0.34, h * 0.44, 4, '#cbd5e1');
    caixa(x + w - 16, y + 4, 10, h - 8, 3, VIDRO);
    ctx.fillStyle = '#111827';
    ctx.fillRect(x + w - 5, 80 - 9, 4, 18);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + w - 4, 80 - 6, 2, 12);
    ctx.fillStyle = VIDRO;
    for (let wx = x + 10; wx < x + w - 30; wx += 22) {
      ctx.fillRect(wx, y + 2, 16, 4);
      ctx.fillRect(wx, y + h - 6, 16, 4);
    }
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + w - 34, y + h - 7, 18, 5);
  } else if (detalhe === 'lixo') {
    // Compactador com frisos atrás e faixa zebrada na traseira.
    caixa(x + w * 0.72, y + 4, w * 0.2, h - 8, 3, VIDRO);
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 3;
    for (let lx = x + 18; lx < x + w * 0.68; lx += 15) {
      ctx.beginPath();
      ctx.moveTo(lx, y + 5);
      ctx.lineTo(lx, y + h - 5);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#111827' : '#facc15';
      ctx.fillRect(x + 2, y + 3 + i * ((h - 6) / 4), 7, (h - 6) / 4);
    }
  } else if (detalhe === 'rabecao') {
    // Plataforma atrás com guincho e giroflex âmbar na cabine.
    caixa(x + 5, y + 5, w * 0.58, h - 10, 3, '#3f3f46');
    ctx.strokeStyle = 'rgba(161,161,170,0.6)';
    ctx.lineWidth = 2;
    for (let lx = x + 14; lx < x + w * 0.6; lx += 11) {
      ctx.beginPath();
      ctx.moveTo(lx, y + 7);
      ctx.lineTo(lx, y + h - 7);
      ctx.stroke();
    }
    caixa(x + w * 0.68, y + 5, w * 0.16, h - 10, 3, VIDRO);
    caixa(x + w * 0.66, 80 - 6, 12, 12, 3, '#f59e0b');
  } else if (detalhe === 'caminhao') {
    // Baú claro atrás da cabine, com faixa refletiva.
    caixa(x + 3, y + 3, w * 0.6, h - 6, 3, '#eef1f4');
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x + w * 0.6 - 2, y + 3, 5, h - 6);
    caixa(x + w * 0.76, y + 4, w * 0.16, h - 8, 3, VIDRO);
  }
}

// Fusca top-down: silhueta oval inconfundível, faróis redondos, motor atrás.
function fusca(ctx, vista = 'lateral') {
  if (vista !== 'lateral') {
    ctx.save();
    ctx.translate(80, 80);
    ctx.rotate(vista === 'frente' ? Math.PI / 2 : -Math.PI / 2);
    ctx.translate(-80, -80);
    fusca(ctx, 'lateral');
    ctx.restore();
    return;
  }
  const w = 92;
  const h = 42;
  const x = (160 - w) / 2;
  const y = (160 - h) / 2;
  ctx.fillStyle = 'rgba(10,16,22,0.25)';
  ctx.beginPath();
  ctx.ellipse(83, 84, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const rx of [x + 12, x + w - 24]) {
    for (const ry of [y - 3, y + h - 6]) {
      ctx.fillStyle = '#11161d';
      ctx.beginPath();
      ctx.roundRect(rx, ry, 12, 9, 3);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(rx + 4, ry + 2.5, 4, 4);
    }
  }
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(80, 80, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = CONTORNO;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Cabine oval com para-brisa e vidro traseiro.
  ctx.fillStyle = VIDRO;
  ctx.beginPath();
  ctx.ellipse(84, 80, 24, h * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(82, 80, 15, h * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = BRILHO;
  ctx.fillRect(96, 80 - h * 0.24, 4, h * 0.48);
  // Faróis redondos, lanternas e frisos do motor atrás.
  for (const ly of [y + 6, y + h - 6]) {
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(x + w - 10, ly, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = CONTORNO;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(x + 9, ly, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(12,74,110,0.8)';
  ctx.lineWidth = 2;
  for (const dy of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(x + 10, 80 + dy);
    ctx.lineTo(x + 24, 80 + dy);
    ctx.stroke();
  }
}

// Cores de rua brasileira: prata, branco, preto, vermelho e azul.
// Ponto de parametrização dos temas visuais: `desenhosVeiculos({ cores,
// pessoas })` troca a paleta sem tocar no desenho; o acabamento por tema
// (detalheDoTema) entra por cima, nos quatro temas.
const CORES = [
  ['#d7dde5', '#aeb9c6'], // prata
  ['#f4f6f8', '#d3dae2'], // branco
  ['#333a44', '#171c23'], // preto
  ['#dc2626', '#991b1b'], // vermelho
  ['#2563eb', '#1e40af'], // azul
];
function montarBase(cores) {
  const BASE = {};
  cores.forEach(([cor, teto], i) => {
    BASE[`veh_sedan_${i}`] = (ctx, vista) => carro(ctx, cor, teto, 96, 40, 0, { tetoSolar: i === 2 }, vista);
    BASE[`veh_hatch_${i}`] = (ctx, vista) => carro(ctx, cor, teto, 88, 40, -12, {}, vista);
    BASE[`veh_picape_${i}`] = (ctx, vista) =>
      carro(ctx, cor, teto, 104, 42, 26, { carga: i === 0 || i === 3 }, vista);
  });
  Object.assign(BASE, {
    // Táxi branco com faixa e luminoso; carro de app prata com adesivo; fusca raro.
    veh_taxi: (ctx, vista) =>
      carro(ctx, '#f4f6f8', '#d3dae2', 96, 40, 0, { faixa: '#f97316', luminoso: true }, vista),
    veh_app: (ctx, vista) => carro(ctx, '#d7dde5', '#aeb9c6', 88, 40, -12, { adesivo: true }, vista),
    veh_fusca: (ctx, vista) => fusca(ctx, vista),
    veh_caminhao: (ctx, vista) => carro(ctx, '#f97316', '#c2410c', 120, 46, 34, { detalhe: 'caminhao' }, vista),
    // Ônibus neutro (branco/cinza): o motor tinge o sprite com a cor da linha.
    veh_onibus: (ctx, vista) => carro(ctx, '#e8edf2', '#f8fafc', 132, 47, 30, { detalhe: 'onibus' }, vista),
    veh_lixo: (ctx, vista) => carro(ctx, '#2f7d32', '#e2e8e2', 120, 46, 34, { detalhe: 'lixo' }, vista),
    veh_rabecao: (ctx, vista) => carro(ctx, '#18181b', '#27272a', 104, 42, -10, { detalhe: 'rabecao' }, vista),
    veh_ambulancia: (ctx, vista) =>
      carro(ctx, '#f8fafc', '#ffffff', 108, 44, 26, { detalhe: 'ambulancia' }, vista),
    veh_policia: (ctx, vista) => carro(ctx, '#1e3a8a', '#f8fafc', 96, 40, 0, { detalhe: 'policia' }, vista),
    veh_bombeiro: (ctx, vista) => carro(ctx, '#b91c1c', '#dc2626', 122, 48, 30, { detalhe: 'bombeiro' }, vista),
  });
  return BASE;
}

export function desenhosVeiculos(tema = {}) {
  const todos = {};
  for (const [nome, fn] of Object.entries(montarBase(tema.cores ?? CORES))) {
    todos[nome] = (ctx) => fn(ctx, 'lateral');
    todos[`${nome}_s`] = (ctx) => fn(ctx, 'frente');
    todos[`${nome}_n`] = (ctx) => fn(ctx, 'tras');
  }
  for (const [nome, fn] of Object.entries(montarPedestres(tema.pessoas))) {
    todos[nome] = fn;
  }
  return todos;
}
