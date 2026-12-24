// Desenho do mapa e gestos. Não sabe nada das regras: devolve células e áreas tocadas.
import { meses } from './textos.js?v=b011d04';

export const LADO = 96;
export const TIPOS = ['Livre', 'Agua', 'Rua', 'Moradia', 'Comercio', 'Industria', 'Predio'];
const CORES = ['#efe6cf', '#1f4e79', '#4a4a4a', '#7cc47a', '#9fd0f0', '#f2d24b'];
const LETRAS = { 3: 'M', 4: 'C', 5: 'I' };
const PREDIOS = {
  Prefeitura: ['Pr', '#6d2f7e'],
  Energia: ['En', '#a8380a'],
  Agua: ['Ag', '#0b6170'],
  Lixo: ['Lx', '#5b4a2f'],
  Saude: ['Sa', '#a3123a'],
  Educacao: ['Ed', '#31409a'],
  Policia: ['Po', '#1c2f52'],
  Bombeiros: ['Bo', '#8c1c13'],
};
const ZOOM_MAXIMO = 48;
const FOLGA_DO_TOQUE = 8;

const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * opcoes.forma(): null (mover e tocar), 'linha', 'retangulo' ou 'predio'.
 * opcoes.tocar(linha, coluna) e opcoes.area({ l0, c0, l1, c1 }) recebem o resultado.
 */
export function criarMapa(canvas, opcoes) {
  const ctx = canvas.getContext('2d');
  // Centro da vista em células (x = coluna, y = linha) e pixels CSS por célula.
  const vista = { x: 49, y: 50, z: 32 };
  const dedos = new Map();
  let dados = { grade: new Uint8Array(), predios: [], porLote: {} };
  let marca = null;
  let camada = null; // { tipo, descobertos, raio, centro }
  let rascunho = null;
  let gesto = null;
  let pedido = false;

  const redesenhar = () => {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(desenhar);
  };

  function enquadrar() {
    const minimo = Math.min(canvas.clientWidth, canvas.clientHeight) / LADO;
    vista.z = limitar(vista.z, minimo, ZOOM_MAXIMO);
    // O centro nunca sai do mapa: ele fica à vista e qualquer borda chega ao meio da tela.
    vista.x = limitar(vista.x, 0, LADO);
    vista.y = limitar(vista.y, 0, LADO);
    canvas.dataset.zoom = vista.z.toFixed(2);
    redesenhar();
  }

  const posicao = (evento) => {
    const r = canvas.getBoundingClientRect();
    return { x: evento.clientX - r.left, y: evento.clientY - r.top };
  };

  /** Ponto da tela em coordenadas do mapa. */
  const noMapa = (p) => ({
    x: vista.x + (p.x - canvas.clientWidth / 2) / vista.z,
    y: vista.y + (p.y - canvas.clientHeight / 2) / vista.z,
  });

  function aproximar(fator, foco) {
    const antes = noMapa(foco);
    vista.z *= fator;
    enquadrar();
    const depois = noMapa(foco);
    vista.x += antes.x - depois.x;
    vista.y += antes.y - depois.y;
    enquadrar();
  }

  function mover(dx, dy) {
    vista.x -= dx / vista.z;
    vista.y -= dy / vista.z;
    enquadrar();
  }

  function area(forma, inicio, fim) {
    const celula = (v) => limitar(Math.floor(v), 0, LADO - 1);
    if (forma === 'predio') {
      // O prédio 2 × 2 fica centrado no dedo.
      const l = limitar(Math.round(fim.y) - 1, 0, LADO - 2);
      const c = limitar(Math.round(fim.x) - 1, 0, LADO - 2);
      return { l0: l, c0: c, l1: l + 1, c1: c + 1 };
    }
    let [l, c] = [celula(fim.y), celula(fim.x)];
    const [li, ci] = [celula(inicio.y), celula(inicio.x)];
    if (forma === 'linha') {
      if (Math.abs(fim.x - inicio.x) >= Math.abs(fim.y - inicio.y)) l = li;
      else c = ci;
    }
    return { l0: Math.min(l, li), c0: Math.min(c, ci), l1: Math.max(l, li), c1: Math.max(c, ci) };
  }

  const par = () => {
    const [a, b] = [...dedos.values()];
    return {
      meio: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      distancia: Math.hypot(a.x - b.x, a.y - b.y) || 1,
    };
  };

  canvas.addEventListener('pointerdown', (evento) => {
    if (evento.pointerType === 'mouse' && evento.button !== 0) return;
    canvas.setPointerCapture(evento.pointerId);
    const p = posicao(evento);
    dedos.set(evento.pointerId, p);
    if (dedos.size === 1) {
      const forma = opcoes.forma();
      gesto = { inicio: p, inicioNoMapa: noMapa(p), forma, andou: false };
      rascunho = forma && area(forma, gesto.inicioNoMapa, gesto.inicioNoMapa);
    } else {
      // Dois dedos sempre movem e aproximam: o desenho em curso é abandonado.
      gesto = { pinca: true };
      rascunho = null;
    }
    redesenhar();
  });

  canvas.addEventListener('pointermove', (evento) => {
    const anterior = dedos.get(evento.pointerId);
    if (!anterior) return;
    const p = posicao(evento);
    if (gesto.pinca) {
      if (dedos.size < 2) return dedos.set(evento.pointerId, p);
      const antes = par();
      dedos.set(evento.pointerId, p);
      const depois = par();
      mover(depois.meio.x - antes.meio.x, depois.meio.y - antes.meio.y);
      return aproximar(depois.distancia / antes.distancia, depois.meio);
    }
    dedos.set(evento.pointerId, p);
    gesto.andou ||= Math.hypot(p.x - gesto.inicio.x, p.y - gesto.inicio.y) > FOLGA_DO_TOQUE;
    if (gesto.forma) {
      rascunho = area(gesto.forma, gesto.inicioNoMapa, noMapa(p));
      redesenhar();
    } else if (gesto.andou) {
      mover(p.x - anterior.x, p.y - anterior.y);
    }
  });

  const soltar = (evento) => {
    if (!dedos.delete(evento.pointerId) || gesto.pinca) return;
    const feito = rascunho;
    rascunho = null;
    redesenhar();
    if (evento.type === 'pointercancel') return;
    if (gesto.forma) {
      if (feito) opcoes.area(feito);
    } else if (!gesto.andou) {
      const { x, y } = noMapa(posicao(evento));
      if (x >= 0 && x < LADO && y >= 0 && y < LADO) opcoes.tocar(Math.floor(y), Math.floor(x));
    }
  };
  // Sem isto o Chrome trata um arrasto rápido como arremesso e engole o toque seguinte
  // (o primeiro toque em Confirmar não virava clique). Os pointer events continuam chegando.
  canvas.addEventListener('touchstart', (evento) => evento.preventDefault(), { passive: false });
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);
  canvas.addEventListener(
    'wheel',
    (evento) => {
      evento.preventDefault();
      aproximar(Math.exp(-evento.deltaY / 400), posicao(evento));
    },
    { passive: false },
  );

  function desenhar() {
    pedido = false;
    const [w, h, z] = [canvas.clientWidth, canvas.clientHeight, vista.z];
    const escala = window.devicePixelRatio || 1;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    ctx.fillStyle = '#b9b6ae';
    ctx.fillRect(0, 0, w, h);
    if (!dados.grade.length) return;

    const ox = w / 2 - vista.x * z;
    const oy = h / 2 - vista.y * z;
    const de = (o) => limitar(Math.floor(-o / z), 0, LADO);
    const ate = (o, tamanho) => limitar(Math.ceil((tamanho - o) / z), 0, LADO);
    const comLetras = z >= 20;
    const fresta = z >= 12 ? 1 : 0;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fonte = (tamanho) => (ctx.font = `700 ${Math.round(tamanho)}px system-ui, sans-serif`);
    fonte(z * 0.5);
    const descobertos = new Set(camada?.descobertos);

    for (let l = de(oy); l < ate(oy, h); l++) {
      for (let c = de(ox); c < ate(ox, w); c++) {
        const [tipo, ocupacao, ligada] = dados.grade.subarray((l * LADO + c) * 3);
        if (TIPOS[tipo] === 'Predio') continue;
        const [x, y] = [ox + c * z, oy + l * z];
        const lote = tipo >= 3;
        // Água e rua são contínuas; o resto mostra a divisa da célula.
        const borda = TIPOS[tipo] === 'Agua' || TIPOS[tipo] === 'Rua' ? 0 : fresta;
        ctx.fillStyle = CORES[tipo];
        ctx.fillRect(x, y, z - borda + 0.5 * !borda, z - borda + 0.5 * !borda);
        if (!lote) continue;
        const porLote = TIPOS[tipo] === 'Moradia' ? dados.porLote.moradia : dados.porLote.emprego;
        ctx.fillStyle = `rgba(0,0,0,${(0.28 * ocupacao) / porLote})`;
        ctx.fillRect(x, y, z - fresta, z - fresta);
        // Cobertura: atendido fica claro na cor do serviço; descoberto, vermelho cheio com "!".
        const coberto = camada && TIPOS[tipo] === 'Moradia' && ocupacao > 0;
        const falta = coberto && descobertos.has(l * LADO + c);
        if (coberto) {
          ctx.fillStyle = falta ? '#d50000' : '#fff';
          ctx.fillRect(x, y, z - fresta, z - fresta);
          if (!falta) {
            ctx.fillStyle = `${PREDIOS[camada.tipo][1]}80`;
            ctx.fillRect(x, y, z - fresta, z - fresta);
          }
        }
        if (!ligada && z >= 8) {
          ctx.strokeStyle = '#222';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([z / 8, z / 8]);
          ctx.strokeRect(x + 2, y + 2, z - 5, z - 5);
          ctx.setLineDash([]);
        }
        if (falta && z >= 8) {
          ctx.fillStyle = '#fff';
          fonte(z * 0.8);
          ctx.fillText('!', x + z / 2, y + z / 2);
          fonte(z * 0.5);
        } else if (comLetras) {
          ctx.fillStyle = '#111';
          ctx.fillText(LETRAS[tipo], x + z / 2, y + z / 2);
        }
      }
    }

    for (const p of dados.predios) {
      const [sigla, cor] = PREDIOS[p.tipo];
      const [x, y] = [ox + p.coluna * z, oy + p.linha * z];
      ctx.fillStyle = cor;
      ctx.fillRect(x + fresta, y + fresta, 2 * z - 2 * fresta, 2 * z - 2 * fresta);
      if (p.obra) listras(x + fresta, y + fresta, 2 * z - 2 * fresta);
      ctx.fillStyle = '#fff';
      if (p.obra && z >= 8) {
        // Os meses que faltam, sobre uma tarja para ler por cima das listras.
        const texto = comLetras ? meses(p.obra.meses) : String(p.obra.meses);
        fonte(Math.max(10, z * 0.42));
        ctx.fillStyle = '#111';
        ctx.fillRect(x + fresta, y + z, 2 * z - 2 * fresta, z - fresta);
        ctx.fillStyle = '#fff';
        ctx.fillText(texto, x + z, y + 1.5 * z);
        fonte(z * 0.5);
      }
      if (!comLetras) continue;
      if (p.obra) {
        // Contorno escuro para a sigla não sumir nas listras.
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 4;
        ctx.strokeText(sigla + p.nivel, x + z, y + 0.55 * z);
      }
      ctx.fillText(sigla + p.nivel, x + z, y + (p.obra ? 0.55 : 1) * z);
    }

    const destaque = rascunho ? { area: rascunho, ruim: false } : marca;
    if (destaque) {
      const { l0, c0, l1, c1 } = destaque.area;
      const r = [ox + c0 * z, oy + l0 * z, (c1 - c0 + 1) * z, (l1 - l0 + 1) * z];
      ctx.fillStyle = destaque.ruim ? 'rgba(200,0,0,.45)' : 'rgba(255,255,255,.45)';
      ctx.fillRect(...r);
      ctx.strokeStyle = destaque.ruim ? '#a40000' : '#111';
      ctx.lineWidth = 3;
      ctx.strokeRect(...r);
    }

    // Círculo do raio: no prédio aberto ou na prévia.
    let centro = camada?.centro;
    if (camada && !centro && destaque) {
      const { l0, c0, l1, c1 } = destaque.area;
      centro = { x: (c0 + c1 + 1) / 2, y: (l0 + l1 + 1) / 2 };
    }
    if (centro) {
      ctx.beginPath();
      ctx.arc(ox + centro.x * z, oy + centro.y * z, camada.raio * z, 0, 2 * Math.PI);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = PREDIOS[camada.tipo][1];
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // O que está desenhado, para o teste de tela.
    canvas.dataset.circulo = centro ? camada.raio : '';
    canvas.dataset.descobertos = camada ? descobertos.size : '';
  }

  function listras(x, y, lado) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, lado, lado);
    ctx.clip();
    ctx.beginPath();
    for (let d = 0; d < 2 * lado; d += lado / 4) {
      ctx.moveTo(x + d, y);
      ctx.lineTo(x + d - lado, y + lado);
    }
    ctx.strokeStyle = '#ffd54a';
    ctx.lineWidth = lado / 12;
    ctx.stroke();
    ctx.restore();
  }

  new ResizeObserver(() => {
    const escala = window.devicePixelRatio || 1;
    canvas.width = Math.round(canvas.clientWidth * escala);
    canvas.height = Math.round(canvas.clientHeight * escala);
    enquadrar();
  }).observe(canvas);

  return {
    atualizar(novos) {
      const igual =
        novos.grade.length === dados.grade.length &&
        novos.grade.every((v, i) => v === dados.grade[i]) &&
        JSON.stringify(novos.predios) === JSON.stringify(dados.predios);
      dados = novos;
      if (!igual) redesenhar();
    },
    marcar(nova) {
      if (JSON.stringify(nova) === JSON.stringify(marca)) return;
      marca = nova;
      redesenhar();
    },
    sobrepor(nova) {
      if (JSON.stringify(nova) === JSON.stringify(camada)) return;
      camada = nova;
      redesenhar();
    },
    /** Leva o ponto ao centro; com `raio`, afasta até o círculo caber na largura. */
    centrarEm(x, y, raio) {
      if (raio) vista.z = Math.min(vista.z, canvas.clientWidth / (2 * raio + 1));
      Object.assign(vista, { x, y });
      canvas.dataset.centro = `${x},${y}`;
      enquadrar();
    },
    centralizar() {
      Object.assign(vista, { x: 49, y: 50, z: 32 });
      enquadrar();
    },
  };
}
