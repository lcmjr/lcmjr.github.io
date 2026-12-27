// Arte dos cartões de construção: o sprite real do prédio (o mesmo do
// mapa, no tema atual) no lugar do emoji sobre gradiente. Ferramenta
// sem prédio (vias, distritos, adutora) ganha desenho próprio simples.
// O HTML do cartão vem do Rust e é reescrito; a arte entra por cima,
// uma vez por cartão (classe `com-arte`), a partir do dock.js.
import { pintarSprite } from './sprites.js?v=e09862a';
import { lerTema } from './temas.js?v=e09862a';

// Ferramenta -> sprite, quando não é o `srv_<Ferramenta>` dos serviços.
const SPRITE_DO_CARTAO = {
  Moradia: 'casa_1', MoradiaAlta: 'res3_0',
  Comercio: 'loja_1', ComercioAlta: 'com3_0', Industria: 'ind2_0',
  ComercioEscritorio: 'esc_0', ComercioHotel: 'hotel_0',
  IndustriaFazenda: 'fazenda_0', IndustriaAlimentos: 'alimentos_0',
  IndustriaMadeireira: 'madeireira_0', IndustriaMoveis: 'moveis_0',
  Trilho: 'srv_Estacao',
};
// Tintas dos distritos, as mesmas do mapa (motor/terreno.rs).
const TINTAS = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#009688', '#1e88e5', '#8e24aa', '#ec407a'];

const cache = new Map();

/** Sprite recortado no conteúdo (sem a margem vazia da célula). */
function spriteRecortado(nome, tema) {
  const chave = `${tema}:${nome}`;
  if (cache.has(chave)) return cache.get(chave);
  const celula = document.createElement('canvas');
  celula.width = celula.height = 160;
  let recorte = null;
  if (pintarSprite(celula.getContext('2d'), nome, tema)) {
    const ctx = celula.getContext('2d');
    const dados = ctx.getImageData(0, 0, 160, 160).data;
    let [x0, y0, x1, y1] = [160, 160, 0, 0];
    for (let y = 0; y < 160; y += 2) {
      for (let x = 0; x < 160; x += 2) {
        if (dados[(y * 160 + x) * 4 + 3] > 8) {
          x0 = Math.min(x0, x); x1 = Math.max(x1, x);
          y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
      }
    }
    if (x1 > x0) recorte = { celula, x0, y0, largura: x1 - x0 + 2, altura: y1 - y0 + 2 };
  }
  cache.set(chave, recorte);
  return recorte;
}

function desenharSprite(ctx, nome, tema) {
  const s = spriteRecortado(nome, tema);
  if (!s) return false;
  const escala = Math.min(248 / s.largura, 164 / s.altura);
  const w = s.largura * escala;
  const h = s.altura * escala;
  ctx.fillStyle = 'rgb(60 35 10 / 18%)';
  ctx.beginPath();
  ctx.ellipse(132, 170, w * 0.42, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(s.celula, s.x0, s.y0, s.largura, s.altura, (264 - w) / 2, 172 - h, w, h);
  return true;
}

// Desenhos em coordenadas lógicas de 132 × 88 (o ctx já vem dobrado).
function via(ctx, ferramenta) {
  const asfalto = '#4b5563';
  const calcada = '#d6c9ae';
  const faixa = (x, y, w, h) => { ctx.fillStyle = '#f8fafc'; ctx.fillRect(x, y, w, h); };
  if (ferramenta === 'Calcadao') {
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(8, 6, 116, 76);
    ctx.strokeStyle = 'rgb(150 120 80 / 35%)'; ctx.lineWidth = 1;
    for (let x = 8; x <= 124; x += 14.5) { ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, 82); ctx.stroke(); }
    for (let y = 6; y <= 82; y += 12.7) { ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(124, y); ctx.stroke(); }
    for (const [x, y] of [[26, 24], [106, 24], [26, 66], [106, 66]]) {
      ctx.fillStyle = '#357338'; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#529b47'; ctx.beginPath(); ctx.arc(x - 3, y - 3, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#92400e'; ctx.fillRect(52, 40, 28, 5);
    return;
  }
  if (ferramenta === 'Rotatoria') {
    ctx.fillStyle = calcada; ctx.fillRect(8, 6, 116, 76);
    ctx.fillStyle = asfalto;
    ctx.fillRect(56, 6, 20, 76); ctx.fillRect(8, 34, 116, 20);
    ctx.beginPath(); ctx.arc(66, 44, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5da24a'; ctx.beginPath(); ctx.arc(66, 44, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#357338'; ctx.beginPath(); ctx.arc(66, 42, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(66, 44, 23, 0, Math.PI * 2); ctx.stroke();
    return;
  }
  if (ferramenta === 'Semaforo') {
    ctx.fillStyle = calcada; ctx.fillRect(8, 6, 116, 76);
    ctx.fillStyle = asfalto;
    ctx.fillRect(48, 6, 36, 76); ctx.fillRect(8, 28, 116, 32);
    for (let y = 10; y < 80; y += 14) faixa(65, y, 2.5, 7);
    ctx.fillStyle = '#1f2937'; ctx.fillRect(90, 14, 4, 52);
    ctx.beginPath(); ctx.roundRect(86, 8, 13, 30, 4); ctx.fill();
    for (const [y, cor] of [[15, '#ef4444'], [23, '#f59e0b'], [31, '#22c55e']]) {
      ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(92.5, y, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  const largura = ferramenta === 'Avenida' ? 76 : 44;
  const x = (132 - largura) / 2;
  ctx.fillStyle = calcada; ctx.fillRect(x - 9, 6, largura + 18, 76);
  ctx.fillStyle = asfalto; ctx.fillRect(x, 6, largura, 76);
  if (ferramenta === 'Avenida') {
    ctx.fillStyle = '#5da24a'; ctx.fillRect(62, 6, 8, 76);
    for (const fx of [46, 84]) for (let y = 10; y < 80; y += 14) faixa(fx, y, 2.5, 7);
  } else if (ferramenta === 'MaoUnica') {
    ctx.fillStyle = '#f8fafc';
    for (const y of [22, 50]) {
      ctx.beginPath();
      ctx.moveTo(66, y - 9); ctx.lineTo(75, y + 2); ctx.lineTo(69, y + 2);
      ctx.lineTo(69, y + 10); ctx.lineTo(63, y + 10); ctx.lineTo(63, y + 2);
      ctx.lineTo(57, y + 2); ctx.closePath(); ctx.fill();
    }
  } else {
    for (let y = 10; y < 80; y += 14) faixa(65, y, 2.5, 7);
  }
}

function distrito(ctx, ferramenta) {
  const numero = Number(ferramenta.slice(6));
  const cor = TINTAS[numero - 1] || '#9ca3af';
  ctx.beginPath();
  ctx.moveTo(66, 10); ctx.lineTo(118, 44); ctx.lineTo(66, 78); ctx.lineTo(14, 44);
  ctx.closePath();
  ctx.fillStyle = cor; ctx.globalAlpha = 0.82; ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgb(255 253 247 / 75%)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(40, 27); ctx.lineTo(92, 61); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(92, 27); ctx.lineTo(40, 61); ctx.stroke();
  if (ferramenta === 'BairroApagar') {
    ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(50, 28); ctx.lineTo(82, 60); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(82, 28); ctx.lineTo(50, 60); ctx.stroke();
  }
}

function adutora(ctx) {
  ctx.fillStyle = '#b5dff2'; ctx.fillRect(8, 6, 116, 76);
  ctx.fillStyle = '#0369a1';
  ctx.beginPath(); ctx.roundRect(14, 36, 104, 17, 8); ctx.fill();
  ctx.fillStyle = '#38bdf8'; ctx.fillRect(14, 39, 104, 5);
  for (const x of [38, 88]) {
    ctx.fillStyle = '#075985'; ctx.fillRect(x, 33, 7, 23);
  }
  ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(66, 28, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(56, 28); ctx.lineTo(76, 28); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(66, 18); ctx.lineTo(66, 38); ctx.stroke();
  ctx.fillStyle = '#075985'; ctx.fillRect(63, 36, 6, 8);
}

const DESENHO_PROPRIO = {
  rua: via, Avenida: via, MaoUnica: via, Calcadao: via,
  Rotatoria: via, Semaforo: via, Adutora: adutora,
};

/** Pinta a arte dos cartões ainda sem arte dentro de `#opcoes`. */
export function pintarArtes(opcoes) {
  const tema = lerTema();
  for (const btn of opcoes.querySelectorAll('#cartoes button[data-ferramenta]:not(.com-arte)')) {
    const ferramenta = btn.dataset.ferramenta;
    const canvas = document.createElement('canvas');
    canvas.className = 'arte';
    canvas.width = 264;
    canvas.height = 176;
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    let pintou = desenharSprite(ctx, SPRITE_DO_CARTAO[ferramenta] || `srv_${ferramenta}`, tema);
    if (!pintou && ferramenta.startsWith('Bairro')) {
      ctx.scale(2, 2); distrito(ctx, ferramenta); pintou = true;
    } else if (!pintou && DESENHO_PROPRIO[ferramenta]) {
      ctx.scale(2, 2); DESENHO_PROPRIO[ferramenta](ctx, ferramenta); pintou = true;
    }
    if (!pintou) continue; // sem arte conhecida: fica o glifo do CSS
    btn.classList.add('com-arte');
    btn.prepend(canvas);
  }
}
