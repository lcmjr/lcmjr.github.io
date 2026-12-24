// Desenho do mapa e gestos. Não sabe nada das regras: devolve células e áreas tocadas.
import { meses } from './textos.js?v=9e9787f';

export const LADO = 96;
/** Bytes por célula da grade: tipo, ocupação, ligada, padrão e nível. */
export const CAMPOS = 5;
export const TIPOS = ['Livre', 'Agua', 'Rua', 'Moradia', 'Comercio', 'Industria', 'Predio', 'Ponte'];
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
  Captacao: ['Ca', '#00695c'],
  Reservatorio: ['Re', '#0277bd'],
};
// Margem descoberta pelo rio baixo, leito seco e o fio que sobra nele.
const MARGEM = '#cdb98b';
const LEITO = '#8a5a33';
const FIO = '#8fd0f0';
// Na ordem das faixas do núcleo: até metade do prazo, no prazo, tarde demais.
const FAIXAS = ['#2e9e4f', '#ffd21f', '#c62828'];
const ZOOM_MAXIMO = 48;
const FOLGA_DO_TOQUE = 8;
// Cidade grande tem dezenas de chamados por dia: além disto, a tela vira confusão.
const MAXIMO_DE_VEICULOS = 40;
/** Meia piscada, em ms: duas por segundo, abaixo do que incomoda quem é sensível. */
const PISCADA = 250;
const HORAS_DA_ENTREGA = 24;

const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * opcoes.forma(): null (mover e tocar), 'linha', 'retangulo' ou 'predio'.
 * opcoes.tocar(linha, coluna) e opcoes.area({ l0, c0, l1, c1 }) recebem o resultado.
 */
export function criarMapa(canvas, animados, opcoes) {
  const ctx = canvas.getContext('2d');
  // Veículos em um canvas à parte: andar a 60 quadros não redesenha o mapa.
  const por_cima = animados.getContext('2d');
  // O relógio vai de `hora + 24 × de` até `hora + 24` em `duracao` ms; 0 é parado.
  let transito = { hora: 0, lista: [], de: 0, inicio: 0, duracao: 0 };
  let quadro = 0;
  let quadros = 0;
  // Centro da vista em células (x = coluna, y = linha) e pixels CSS por célula.
  const vista = { x: 49, y: 50, z: 32 };
  const dedos = new Map();
  let dados = { grade: new Uint8Array(), predios: [], porLote: {}, vazao: [], seco: 0 };
  let marca = null;
  let camada = null; // { tipo, descobertos, raio, centro, faixas }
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
    const faixas = camada?.faixas && new Map(camada.faixas);
    // Lotes desenhados com 1, 2 e 3 pontos.
    const comPontos = [0, 0, 0];

    for (let l = de(oy); l < ate(oy, h); l++) {
      for (let c = de(ox); c < ate(ox, w); c++) {
        const [tipo, ocupacao, ligada, padrao, nivel] = dados.grade.subarray((l * LADO + c) * CAMPOS);
        if (TIPOS[tipo] === 'Predio') continue;
        const [x, y] = [ox + c * z, oy + l * z];
        const rua = eRua(tipo);
        const lote = tipo >= 3 && !rua;
        // Água e rua são contínuas; o resto mostra a divisa da célula.
        const borda = TIPOS[tipo] === 'Agua' || rua ? 0 : fresta;
        const faixa = rua ? faixas?.get(l * LADO + c) : undefined;
        ctx.fillStyle = FAIXAS[faixa] ?? CORES[rua ? TIPOS.indexOf('Rua') : tipo];
        // Rio baixo: o fundo é a margem ou o leito, e a água vem por cima, mais estreita.
        if (TIPOS[tipo] === 'Agua' && dados.vazao[l] < 1000) ctx.fillStyle = dados.vazao[l] < dados.seco ? LEITO : MARGEM;
        ctx.fillRect(x, y, z - borda + 0.5 * !borda, z - borda + 0.5 * !borda);
        if (faixa && z >= 8) marcarFaixa(faixa, x, y, z);
        if (TIPOS[tipo] === 'Ponte') guardaCorpo(l, c, x, y, z);
        if (!lote) continue;
        // por_lote segue a ordem das zonas em TIPOS, a partir de Moradia.
        const porLote = dados.porLote[tipo - TIPOS.indexOf('Moradia')][padrao];
        ctx.fillStyle = `rgba(0,0,0,${(0.28 * ocupacao) / porLote})`;
        ctx.fillRect(x, y, z - fresta, z - fresta);
        // Cobertura: atendido fica claro na cor do serviço; descoberto, vermelho cheio com "!".
        // Com ruas pintadas, os lotes esmaecem para as faixas aparecerem.
        const coberto = camada && !faixas && TIPOS[tipo] === 'Moradia' && ocupacao > 0;
        const falta = (coberto || faixas) && descobertos.has(l * LADO + c);
        if (faixas) {
          ctx.fillStyle = falta ? '#d50000' : 'rgba(255,255,255,.65)';
          ctx.fillRect(x, y, z - fresta, z - fresta);
        } else if (coberto) {
          ctx.fillStyle = falta ? '#d50000' : '#fff';
          ctx.fillRect(x, y, z - fresta, z - fresta);
          if (!falta) {
            ctx.fillStyle = `${PREDIOS[camada.tipo][1]}80`;
            ctx.fillRect(x, y, z - fresta, z - fresta);
          }
        }
        // Depois da cobertura, para não sumir nela.
        const bordaAlta = padrao === 1 && z >= 8 ? Math.max(2, z / 10) : 0;
        if (bordaAlta) {
          ctx.strokeStyle = '#111';
          ctx.lineWidth = bordaAlta;
          const lado = z - fresta - bordaAlta;
          ctx.strokeRect(x + bordaAlta / 2, y + bordaAlta / 2, lado, lado);
        }
        if (!ligada && z >= 8) {
          ctx.strokeStyle = '#222';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([z / 8, z / 8]);
          const recuo = bordaAlta + 2;
          ctx.strokeRect(x + recuo, y + recuo, z - 2 * recuo - 1, z - 2 * recuo - 1);
          ctx.setLineDash([]);
        }
        if (!camada && ocupacao > 0 && z >= 12) {
          pontos(nivel, x + (z - fresta) / 2, y + bordaAlta, z);
          comPontos[nivel - 1]++;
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

    for (let l = de(oy); l < ate(oy, h); l++) if (dados.vazao[l] < 1000) rioBaixo(l, ox, oy, z);

    for (const p of dados.predios) {
      const [sigla, cor] = PREDIOS[p.modelo === 'Padrao' ? p.tipo : p.modelo];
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
    let centro = camada?.raio ? camada.centro : null;
    if (camada?.raio && !centro && destaque) {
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
    // A menor vazão do rio, por mil, e quantas linhas estão secas.
    canvas.dataset.vazao = Math.min(...dados.vazao);
    canvas.dataset.secos = dados.vazao.filter((v) => v < dados.seco).length;
    canvas.dataset.pontos = comPontos.some(Boolean) ? comPontos : '';
    // Quantas ruas de cada faixa.
    canvas.dataset.faixas = faixas ? FAIXAS.map((_, n) => camada.faixas.filter((f) => f[1] === n).length) : '';
    pintarTransito();
  }

  const tipoEm = (l, c) => TIPOS[dados.grade[(l * LADO + c) * CAMPOS]];
  const eAguaOuPonte = (l, c) => ['Agua', 'Ponte'].includes(tipoEm(l, c));

  /** Trechos de água seguidos na linha: [primeira coluna, depois da última]. */
  function trechos(l) {
    const achados = [];
    for (let c = 0; c < LADO; c++) {
      if (!eAguaOuPonte(l, c)) continue;
      const de = c;
      while (c + 1 < LADO && eAguaOuPonte(l, c + 1)) c++;
      achados.push([de, c + 1]);
    }
    return achados;
  }

  /** Pinta de `x0` a `x1` (em células) só onde a linha `l` é água: ponte e terra ficam. */
  function pintarNaAgua(l, x0, x1, ox, y, z, altura) {
    for (let c = Math.max(0, Math.floor(x0)); c < Math.min(LADO, x1); c++) {
      if (tipoEm(l, c) !== 'Agua') continue;
      const [a, b] = [Math.max(c, x0), Math.min(c + 1, x1)];
      ctx.fillRect(ox + a * z, y, (b - a) * z + 0.5, altura);
    }
  }

  /** A água estreita e clara de uma linha com pouca vazão, afinada de fora para dentro. */
  function rioBaixo(l, ox, oy, z) {
    const seco = dados.vazao[l] < dados.seco;
    const f = dados.vazao[l] / 1000;
    // Do azul cheio (#1f4e79) a um mais claro (#5aa6d6).
    const cor = [[31, 90], [78, 166], [121, 214]].map(([cheio, claro]) => Math.round(claro + (cheio - claro) * f));
    ctx.fillStyle = seco ? FIO : `rgb(${cor})`;
    const largura = ([de, ate]) => (seco ? Math.max(3 / z, 0.22) : Math.max(0.4, f * (ate - de)));
    const y = oy + l * z;
    for (const trecho of trechos(l)) {
      const [meio, meia] = [(trecho[0] + trecho[1]) / 2, largura(trecho) / 2];
      pintarNaAgua(l, meio - meia, meio + meia, ox, y, z, z + 0.5);
      // Liga ao trecho vizinho quando o rio faz curva, meia emenda em cada linha.
      for (const vizinha of [l - 1, l + 1]) {
        if (vizinha < 0 || vizinha >= LADO) continue;
        for (const outro of trechos(vizinha)) {
          if (outro[0] > trecho[1] || outro[1] < trecho[0]) continue;
          const alvo = (outro[0] + outro[1]) / 2;
          if (alvo === meio) continue;
          const alto = Math.min(z / 2, meia * z);
          const topo = vizinha < l ? y : y + z - alto;
          pintarNaAgua(l, Math.min(meio, alvo) - meia, Math.max(meio, alvo) + meia, ox, topo, z, alto);
        }
      }
    }
  }

  /** O nível do lote no alto dele: pontos escuros com aro branco, acima da letra. */
  function pontos(quantos, meio, topo, z) {
    const raio = Math.max(1.5, z * 0.07);
    ctx.fillStyle = '#111';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    for (let n = 0; n < quantos; n++) {
      ctx.beginPath();
      ctx.arc(meio + (n - (quantos - 1) / 2) * (2 * raio + 2), topo + raio + 1, raio, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#111';
  }

  const eRua = (tipo) => TIPOS[tipo] === 'Rua' || TIPOS[tipo] === 'Ponte';

  /** Além da cor: ponto preto no amarelo, X branco no vermelho. */
  function marcarFaixa(faixa, x, y, z) {
    if (faixa === 1) {
      ctx.fillStyle = '#111';
      ctx.fillRect(x + 0.4 * z, y + 0.4 * z, 0.2 * z, 0.2 * z);
      return;
    }
    ctx.beginPath();
    for (const [de, ate] of [[0.3, 0.7], [0.7, 0.3]]) {
      ctx.moveTo(x + de * z, y + 0.3 * z);
      ctx.lineTo(x + ate * z, y + 0.7 * z);
    }
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = Math.max(1, z / 12);
    ctx.stroke();
  }

  /** Linha clara nos lados da ponte que não continuam em rua. */
  function guardaCorpo(l, c, x, y, z) {
    const e = Math.max(1, z / 8);
    ctx.fillStyle = '#e8e2cf';
    for (const [dl, dc, ...r] of [
      [-1, 0, x, y, z, e],
      [1, 0, x, y + z - e, z, e],
      [0, -1, x, y, e, z],
      [0, 1, x + z - e, y, e, z],
    ]) {
      const [vl, vc] = [l + dl, c + dc];
      const segue = vl >= 0 && vl < LADO && vc >= 0 && vc < LADO && eRua(dados.grade[(vl * LADO + vc) * CAMPOS]);
      if (!segue) ctx.fillRect(...r);
    }
  }

  const fracao = (agora) => {
    const { de, inicio, duracao } = transito;
    return duracao ? Math.min(1, de + ((1 - de) * (agora - inicio)) / duracao) : de;
  };

  /** A rua `i` encosta no prédio 2 × 2? */
  const encosta = ({ linha, coluna }, i) => {
    const [l, c] = [Math.floor(i / LADO) - linha, (i % LADO) - coluna];
    return ((l === -1 || l === 2) && (c === 0 || c === 1)) || ((c === -1 || c === 2) && (l === 0 || l === 1));
  };

  function pintarTransito() {
    cancelAnimationFrame(quadro);
    quadro = 0;
    const [w, h, z] = [canvas.clientWidth, canvas.clientHeight, vista.z];
    const escala = window.devicePixelRatio || 1;
    por_cima.setTransform(escala, 0, 0, escala, 0, 0);
    por_cima.clearRect(0, 0, w, h);
    const agora = performance.now();
    const f = fracao(agora);
    const t = transito.hora + 24 * f;
    const ox = w / 2 - vista.x * z;
    const oy = h / 2 - vista.y * z;
    const canto = (i) => [ox + (i % LADO) * z, oy + Math.floor(i / LADO) * z];
    const aVista = (i) => {
      const [x, y] = canto(i);
      return x > -z && x < w && y > -z && y < h;
    };
    const lado = Math.max(6, z / 2);
    const acesa = Math.floor(agora / PISCADA) % 2 === 0;
    const veiculos = [];
    const fases = [];
    let vivos = false;
    for (const { tipo, saida, chegada, volta, caminho, alvo = caminho.at(-1) } of transito.lista) {
      if (volta <= t || !(caminho.some(aVista) || aVista(alvo))) continue;
      vivos = true;
      if (t < saida) continue;
      if (veiculos.length >= MAXIMO_DE_VEICULOS) break;
      const cor = PREDIOS[tipo][1];
      const contornar = (x, y, l) => {
        for (const [traco, largura] of [['#fff', 6], [cor, 3]]) {
          por_cima.strokeStyle = traco;
          por_cima.lineWidth = largura;
          por_cima.strokeRect(x + 1.5, y + 1.5, l - 3, l - 3);
        }
      };
      const ida = chegada - saida || 1;
      const falta = volta - t;
      let fase = t < chegada ? 'ida' : falta > ida ? 'local' : 'volta';
      if (tipo === 'Saude' && fase === 'volta' && falta < HORAS_DA_ENTREGA) fase = 'entrega';
      if (fase === 'ida') contornar(...canto(alvo), z);
      // O paciente está chegando: o hospital pisca.
      if (fase === 'entrega' && acesa) {
        const base = dados.predios.find((p) => p.tipo === tipo && encosta(p, caminho[0]));
        if (base) contornar(...canto(base.linha * LADO + base.coluna), 2 * z);
      }
      // Vai, espera no local e volta no mesmo tempo da ida.
      const parte = Math.min(1, (t - saida) / ida, falta / ida);
      const passo = parte * (caminho.length - 1);
      const [a, b] = [caminho[Math.floor(passo)], caminho[Math.ceil(passo)]];
      const resto = passo % 1;
      const [ax, ay] = canto(a);
      const [bx, by] = canto(b);
      const x = ax + (bx - ax) * resto + z / 2;
      const y = ay + (by - ay) * resto + z / 2;
      por_cima.fillStyle = cor;
      por_cima.fillRect(x - lado / 2, y - lado / 2, lado, lado);
      por_cima.strokeStyle = fase === 'ida' && acesa ? '#ffd400' : '#fff';
      por_cima.lineWidth = fase === 'ida' ? 3 : 2;
      por_cima.strokeRect(x - lado / 2, y - lado / 2, lado, lado);
      if (tipo === 'Saude' && (fase === 'volta' || fase === 'entrega')) {
        por_cima.fillStyle = '#fff';
        por_cima.beginPath();
        por_cima.arc(x, y, lado / 5, 0, 2 * Math.PI);
        por_cima.fill();
      }
      fases.push(fase);
      veiculos.push(`${((x - ox) / z).toFixed(2)},${((y - oy) / z).toFixed(2)}`);
    }
    // O que está desenhado, para o teste de tela.
    animados.dataset.veiculos = veiculos.join(' ');
    animados.dataset.fases = fases.join(' ');
    animados.dataset.quadros = ++quadros;
    if (vivos && transito.duracao && f < 1) quadro = requestAnimationFrame(pintarTransito);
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
    animados.width = canvas.width;
    animados.height = canvas.height;
    enquadrar();
  }).observe(canvas);

  return {
    atualizar(novos) {
      const igual =
        novos.grade.length === dados.grade.length &&
        novos.grade.every((v, i) => v === dados.grade[i]) &&
        JSON.stringify(novos.predios) === JSON.stringify(dados.predios) &&
        String(novos.vazao) === String(dados.vazao);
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
    /** Viagens do dia que começa em `hora`; o dia passa em `duracao` ms, ou está parado (0). */
    animar(hora, lista, duracao) {
      const agora = performance.now();
      if (hora !== transito.hora || duracao !== transito.duracao) {
        // Dia novo recomeça; pausar e soltar continuam de onde estava.
        const de = hora === transito.hora ? fracao(agora) : 0;
        transito = { hora, lista, de, inicio: agora, duracao };
      } else transito.lista = lista;
      pintarTransito();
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
