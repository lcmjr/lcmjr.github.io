// Desenho do mapa e gestos. Não sabe nada das regras: devolve células e áreas tocadas.
import { CURTOS, funerario, meses } from './textos.js?v=414dda2';
import { ICONES } from './icones.js?v=414dda2';
import { criarCarros } from './carros.js?v=414dda2';
import { formas } from './formas.js?v=414dda2';
import { medir } from './medidor.js?v=414dda2';
import { criarMotor } from './motor.js?v=414dda2';

export const LADO = 96;
/** Bytes por célula da grade: tipo, ocupação, ligada, padrão, nível e quanto cabe. */
export const CAMPOS = 6;
export const TIPOS = ['Livre', 'Agua', 'Rua', 'Moradia', 'Comercio', 'Industria', 'Predio', 'Ponte', 'Obra'];
const CORES = ['#efe6cf', '#1f4e79', '#4a4a4a', '#7cc47a', '#9fd0f0', '#f2d24b'];
const LETRAS = { 3: 'M', 4: 'C', 5: 'I' };
// Ícone e cor de cada construção: o tipo do serviço ou, se não for o padrão, o modelo.
const PREDIOS = {
  Prefeitura: ['building-community', '#6d2f7e'],
  Energia: ['bolt', '#a8380a'],
  Agua: ['droplet', '#0b6170'],
  Lixo: ['recycle', '#5b4a2f'],
  Saude: ['hospital', '#a3123a'],
  Educacao: ['school', '#31409a'],
  Policia: ['badge', '#1c2f52'],
  Bombeiros: ['firetruck', '#8c1c13'],
  Captacao: ['wave-sine', '#00695c'],
  Reservatorio: ['bucket-droplet', '#0277bd'],
  Carvao: ['building-factory-2', '#3e3a36'],
  Eolica: ['building-wind-turbine', '#2e7d32'],
  Cemiterio: ['grave', '#455a64'],
  Crematorio: ['flame', '#6d4c41'],
};
const NO_MAPA = {
  ...CURTOS,
  Prefeitura: 'Prefeitura',
  Captacao: 'Captação',
  Reservatorio: 'Reservatório',
  Carvao: 'Carvão',
  Eolica: 'Eólica',
  Cemiterio: 'Cemitério',
  Crematorio: 'Crematório',
};
const TRACOS = Object.fromEntries(Object.entries(ICONES).map(([nome, d]) => [nome, new Path2D(d)]));
const OBRAS = {
  Porto: ['Porto', '#004d40'],
  Estadio: ['Estádio', '#33691e'],
  Exposicao: ['Expo', '#ad1457'],
  Hidreletrica: ['Hi', '#01579b'],
};
// Margem descoberta pelo rio baixo, leito seco e o fio que sobra nele.
const MARGEM = '#cdb98b';
const LEITO = '#8a5a33';
const FIO = '#8fd0f0';
// Na ordem das faixas do núcleo: até metade do prazo, no prazo, tarde demais.
const FAIXAS = ['#2e9e4f', '#ffd21f', '#c62828'];
const ZOOM_MAXIMO = 48;
const FOLGA_DO_TOQUE = 8;
const SEGURAR_MS = 500;
// Cidade grande tem dezenas de chamados por dia: além disto, a tela vira confusão.
const MAXIMO_DE_VEICULOS = 40;
/** Meia piscada, em ms: duas por segundo, abaixo do que incomoda quem é sensível. */
const PISCADA = 250;
const HORAS_DA_ENTREGA = 24;

const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * opcoes.forma(): null (mover e tocar), 'linha', 'retangulo' ou 'predio'.
 * opcoes.tocar(linha, coluna) e opcoes.area({ l0, c0, l1, c1 }) recebem o resultado.
 * opcoes.segurar(linha, coluna), com o dedo parado, devolve a área a usar no lugar do desenho, ou nada.
 */
export function criarMapa(canvas, animados, opcoes) {
  // O mapa vai à placa; `?motor=2d`, ou um aparelho sem WebGL2, usa o Canvas 2D. O WebGL2 é pedido antes de qualquer 2D no canvas.
  const webgl = new URLSearchParams(location.search).get('motor') !== '2d' ? canvas.getContext('webgl2', { antialias: false }) : null;
  // Sem cidade aberta o motor não desenha: o fundo do mapa fica por conta do CSS.
  if (webgl) canvas.style.background = '#b9b6ae';
  // O motor nasce no primeiro uso, quando a ponte já carregou.
  let motor = null;
  const motorDe = () => (motor ||= webgl && opcoes.ponte() && criarMotor(webgl, canvas, opcoes.ponte(), redesenhar));
  const cena = (mensagem) => medir('cena', () => motorDe()?.cena(mensagem));
  // Trocado por um instante pelo de cada carimbo, para os mesmos traços servirem aos dois.
  let ctx = webgl ? null : canvas.getContext('2d');
  // Cada construção é desenhada uma vez em um canvas fora da tela e depois só copiada:
  // traço a traço, o mapa cheio passava do tempo de um quadro. Valem para um zoom.
  const carimbos = new Map();
  let zoomDosCarimbos = '';
  // Veículos em um canvas à parte: andar a 60 quadros não redesenha o mapa.
  const por_cima = animados.getContext('2d');
  // O relógio vai de `hora + 24 × de` até `hora + 24` em `duracao` ms; 0 é parado.
  let transito = { hora: 0, lista: [], de: 0, inicio: 0, duracao: 0 };
  let quadro = 0;
  let quadros = 0;
  const carros = criarCarros(LADO);
  // Quem pede menos movimento não vê carros.
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  // Centro da vista em células (x = coluna, y = linha) e pixels CSS por célula.
  const vista = { x: 49, y: 50, z: 32 };
  const dedos = new Map();
  let dados = { grade: new Uint8Array(), predios: [], canteiros: [], vazao: [], seco: 0, adutoras: [] };
  // As formas da grade atual, e quais células elas cobrem.
  let construcoes = [];
  let cobertas = new Uint8Array();
  let marca = null;
  // A marcação que o motor tem, para só mandar quando muda (inclui o rascunho do dedo).
  let marcaNoMotor = 'null';
  // Quando os `data-*` do motor foram gravados pela última vez.
  let escrito = 0;
  let camada = null; // { tipo, descobertos, raio, centro, faixas, origens }
  let rascunho = null;
  let gesto = null;
  // O quadro pedido, ou 0.
  let pedido = 0;

  const redesenhar = () => {
    pedido ||= requestAnimationFrame(desenhar);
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
      // O prédio fica centrado no dedo: 2 × 2, ou o lado da grande obra.
      const lado = opcoes.lado();
      const l = limitar(Math.round(fim.y - lado / 2), 0, LADO - lado);
      const c = limitar(Math.round(fim.x - lado / 2), 0, LADO - lado);
      return { l0: l, c0: c, l1: l + lado - 1, c1: c + lado - 1 };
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

  let segurando;
  function segurar(deste) {
    // Outro gesto começou, ou o dedo andou: era um desenho.
    if (gesto !== deste || gesto.andou || !dedos.size) return;
    const { x, y } = gesto.inicioNoMapa;
    const feito = opcoes.segurar(Math.floor(y), Math.floor(x));
    if (!feito) return;
    gesto = { pinca: true }; // o gesto acabou: soltar o dedo não desenha nada
    rascunho = null;
    redesenhar();
    opcoes.area(feito);
  }

  canvas.addEventListener('pointerdown', (evento) => {
    clearTimeout(segurando);
    if (evento.pointerType === 'mouse' && evento.button !== 0) return;
    canvas.setPointerCapture(evento.pointerId);
    const p = posicao(evento);
    dedos.set(evento.pointerId, p);
    if (dedos.size === 1) {
      const forma = opcoes.forma();
      gesto = { inicio: p, inicioNoMapa: noMapa(p), forma, andou: false };
      rascunho = forma && area(forma, gesto.inicioNoMapa, gesto.inicioNoMapa);
      if (forma === 'linha') segurando = setTimeout(segurar, SEGURAR_MS, gesto);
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
    clearTimeout(segurando);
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
    cancelAnimationFrame(pedido);
    pedido = 0;
    medir('mapa', webgl ? desenharMotor : desenharMapa);
    // Veículos ficam fora da medição do mapa.
    if (dados.grade.length) pintarTransito();
  }

  /** Com o motor, o mapa é uma lista de peças para a placa. */
  function desenharMotor() {
    const destaque = rascunho ? { area: rascunho, ruim: false } : marca;
    const texto = JSON.stringify(destaque);
    if (texto !== marcaNoMotor && motorDe()) {
      cena({ op: 'marca', area: destaque?.area ?? null, ruim: Boolean(destaque?.ruim) });
      marcaNoMotor = texto;
    }
    const agora = performance.now();
    const bits = motorDe()?.desenhar(vista, {
      largura: canvas.clientWidth,
      altura: canvas.clientHeight,
      dpr: window.devicePixelRatio || 1,
      agora,
      semMovimento: semMovimento.matches,
    });
    // Os `data-*` para o teste: a cada quadro parado ou com lista nova; na animação, no máximo a cada 100 ms.
    if (bits !== undefined && (bits & 1 || !(bits & 2) || agora - escrito >= 100)) {
      const feito = motor.desenhado();
      Object.assign(canvas.dataset, feito.mapa);
      Object.assign(animados.dataset, feito.veiculos);
      escrito = agora;
    }
    // Bit 2: há veículos andando no motor.
    if (bits & 2) redesenhar();
  }

  function desenharMapa() {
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
    fonte(z * 0.5);
    const descobertos = new Set(camada?.descobertos);
    const faixas = camada?.faixas && new Map(camada.faixas);
    // Fumaça por célula, por mil, só nas que têm.
    const fumaca = camada?.fumaca && new Map(camada.fumaca);
    // Lotes de onde sai metade das viagens do trecho tocado.
    const origens = new Set(camada?.origens);
    const adutoras = new Set(dados.adutoras);
    // Construções (ou lotes sozinhos, sem forma) desenhadas com 1, 2 e 3 pontos.
    const comPontos = [0, 0, 0];
    // De perto e sem mapa de cobertura, os lotes viram construções.
    const comFormas = z >= 12 && !camada;

    for (let l = de(oy); l < ate(oy, h); l++) {
      for (let c = de(ox); c < ate(ox, w); c++) {
        const [tipo, ocupacao, ligada, padrao, nivel, cabem] = dados.grade.subarray((l * LADO + c) * CAMPOS);
        // Lote coberto por uma construção é desenhado inteiro depois, mesmo cortado pela borda.
        if (TIPOS[tipo] === 'Predio' || TIPOS[tipo] === 'Obra' || (comFormas && cobertas[l * LADO + c])) continue;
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
        const sujeira = fumaca?.get(l * LADO + c);
        if (sujeira) {
          ctx.fillStyle = `rgba(60,50,40,${(0.6 * sujeira) / 1000})`;
          ctx.fillRect(x, y, z - borda + 0.5 * !borda, z - borda + 0.5 * !borda);
        }
        if (TIPOS[tipo] === 'Ponte') guardaCorpo(l, c, x, y, z);
        // Adutora: um quadrado azul com aro claro no meio da rua.
        if (rua && adutoras.has(l * LADO + c)) {
          ctx.fillStyle = '#e8e2cf';
          ctx.fillRect(x + 0.25 * z, y + 0.25 * z, 0.5 * z, 0.5 * z);
          ctx.fillStyle = '#1565c0';
          ctx.fillRect(x + 0.32 * z, y + 0.32 * z, 0.36 * z, 0.36 * z);
        }
        if (!lote) continue;
        // Quem ficou depois de o lote perder nível passa do que cabe: escurece como cheio.
        ctx.fillStyle = `rgba(0,0,0,${0.28 * Math.min(1, ocupacao / cabem)})`;
        ctx.fillRect(x, y, z - fresta, z - fresta);
        // Cobertura: atendido fica claro na cor do serviço; descoberto, vermelho cheio com "!".
        // Com ruas pintadas, os lotes esmaecem para as faixas aparecerem.
        const coberto = camada && !fumaca && !faixas && TIPOS[tipo] === 'Moradia' && ocupacao > 0;
        const falta = (coberto || faixas) && descobertos.has(l * LADO + c);
        const origem = origens.has(l * LADO + c);
        if (faixas) {
          ctx.fillStyle = falta ? '#d50000' : origem ? '#1565c0' : 'rgba(255,255,255,.65)';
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
        } else if (comLetras && !ocupacao) {
          ctx.fillStyle = origem ? '#fff' : '#111';
          ctx.fillText(LETRAS[tipo], x + z / 2, y + z / 2);
        }
      }
    }

    for (let l = de(oy); l < ate(oy, h); l++) if (dados.vazao[l] < 1000) rioBaixo(l, ox, oy, z);
    // Quantas construções de 1, 2 e 4 lotes.
    const tamanhos = [0, 0, 0];
    if (comFormas) {
      for (const b of construcoes) {
        const [x, y] = [ox + b.coluna * z, oy + b.linha * z];
        if (x >= w || y >= h || x + b.largura * z <= 0 || y + b.altura * z <= 0) continue;
        const imagem = carimbo(b, z, fresta, escala);
        // No pixel inteiro, para a cópia não borrar.
        const [px, py] = [Math.round(x * escala) / escala, Math.round(y * escala) / escala];
        ctx.drawImage(imagem, px, py, imagem.width / escala, imagem.height / escala);
        comPontos[b.nivel - 1]++;
        tamanhos[Math.log2(b.largura * b.altura)]++;
      }
    }

    let icones = 0;
    for (const p of dados.predios) {
      const chave = p.modelo === 'Padrao' ? p.tipo : p.modelo;
      // Um prédio ainda sem ícone aparece só com o quadrado e o nome.
      const [nome, cor] = PREDIOS[chave] ?? [null, '#555'];
      const [x, y] = [ox + p.coluna * z, oy + p.linha * z];
      ctx.fillStyle = cor;
      ctx.fillRect(x + fresta, y + fresta, 2 * z - 2 * fresta, 2 * z - 2 * fresta);
      if (p.obra) listras(x + fresta, y + fresta, 2 * z - 2 * fresta);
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
      if (z < 8) continue;
      // De perto, o nome e o nível vão embaixo do ícone; na obra, o ícone fica na metade de cima.
      const comNome = z >= 28 && !p.obra;
      const lado = z * (p.obra ? 0.85 : comNome ? 1.05 : 1.4);
      const meio = y + z * (p.obra ? 0.52 : comNome ? 0.74 : 1);
      if (nome) {
        icone(nome, x + z, meio, lado, p.obra);
        icones++;
      }
      if (comNome || (comLetras && !p.obra)) {
        const texto = comNome ? `${NO_MAPA[chave] ?? chave} ${p.nivel}` : p.nivel;
        fonte(Math.max(9, z * 0.3));
        ctx.fillStyle = '#fff';
        if (comNome) ctx.fillText(texto, x + z, y + 1.62 * z, 2 * z - 6);
        else ctx.fillText(texto, x + 1.78 * z, y + 1.74 * z);
        fonte(z * 0.5);
      }
    }
    canvas.dataset.icones = icones || '';

    // O canteiro se preenche em três partes, uma por fase.
    for (const o of dados.canteiros) {
      const [sigla, cor] = OBRAS[o.obra];
      const [x, y, lado] = [ox + o.coluna * z + fresta, oy + o.linha * z + fresta, o.lado * z - 2 * fresta];
      ctx.fillStyle = cor;
      ctx.fillRect(x, y, lado, lado);
      if (!o.pronta) {
        const vazio = (lado * (3 - o.fases)) / 3;
        ctx.fillStyle = '#cfc8b4';
        ctx.fillRect(x, y, lado, vazio);
        if (o.meses) listras(x, y + vazio - lado / 3, lado / 3);
      }
      if (!comLetras) continue;
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 4;
      ctx.strokeText(sigla, x + lado / 2, y + lado / 2);
      ctx.fillStyle = '#fff';
      ctx.fillText(sigla, x + lado / 2, y + lado / 2);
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
    canvas.dataset.origens = camada?.origens ? origens.size : '';
    // A menor vazão do rio, por mil, e quantas linhas estão secas.
    canvas.dataset.vazao = Math.min(...dados.vazao);
    canvas.dataset.secos = dados.vazao.filter((v) => v < dados.seco).length;
    canvas.dataset.pontos = comPontos.some(Boolean) ? comPontos : '';
    canvas.dataset.construcoes = tamanhos.some(Boolean) ? tamanhos : '';
    // Quantas ruas de cada faixa.
    canvas.dataset.fumaca = fumaca ? fumaca.size : '';
    canvas.dataset.faixas = faixas ? FAIXAS.map((_, n) => camada.faixas.filter((f) => f[1] === n).length) : '';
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

  /** Ícone branco de 24 × 24 centrado em (x, y); com contorno escuro por cima das listras. */
  function icone(nome, x, y, lado, contornado) {
    ctx.save();
    ctx.translate(x - lado / 2, y - lado / 2);
    ctx.scale(lado / 24, lado / 24);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [cor, largura] of contornado ? [['#111', 4.5], ['#fff', 2]] : [['#fff', 2]]) {
      ctx.strokeStyle = cor;
      ctx.lineWidth = largura;
      ctx.stroke(TRACOS[nome]);
    }
    ctx.restore();
  }

  const fonte = (tamanho) => (ctx.font = `700 ${Math.round(tamanho)}px system-ui, sans-serif`);
  const retangulo = (cor, x, y, largura, altura) => {
    ctx.fillStyle = cor;
    ctx.fillRect(x, y, largura, altura);
  };

  function contorno(cor, espessura, x, y, largura, altura) {
    ctx.strokeStyle = cor;
    ctx.lineWidth = espessura;
    ctx.strokeRect(x + espessura / 2, y + espessura / 2, largura - espessura, altura - espessura);
  }

  function poligono(cor, ...p) {
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (let n = 2; n < p.length; n += 2) ctx.lineTo(p[n], p[n + 1]);
    ctx.fillStyle = cor;
    ctx.fill();
  }

  /** O canvas da construção, guardado por tudo o que muda a aparência dela. */
  function carimbo(b, z, fresta, escala) {
    const zoom = `${z} ${escala}`;
    if (zoom !== zoomDosCarimbos) {
      carimbos.clear();
      zoomDosCarimbos = zoom;
    }
    // Lotes que se juntam cabem o mesmo tanto.
    const cabem = dados.grade[(b.linha * LADO + b.coluna) * CAMPOS + 5] * b.largura * b.altura;
    // Em décimos: bastam para o olho e não criam um carimbo por morador.
    const cheia = Math.min(10, Math.round((10 * b.ocupacao) / cabem)) / 10;
    const chave = `${b.tipo} ${b.padrao} ${b.nivel} ${b.largura} ${b.altura} ${cheia}`;
    let imagem = carimbos.get(chave);
    if (imagem) return imagem;
    imagem = document.createElement('canvas');
    imagem.width = Math.ceil((b.largura * z - fresta) * escala);
    imagem.height = Math.ceil((b.altura * z - fresta) * escala);
    const tela = ctx;
    ctx = imagem.getContext('2d');
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    construcao(b, cheia, z, fresta);
    ctx = tela;
    carimbos.set(chave, imagem);
    return imagem;
  }

  /** Terreno na cor da zona, o telhado com margem, a ocupação e os pontos. */
  function construcao(b, cheia, z, fresta) {
    const [x, y] = [0, 0];
    const terreno = [b.largura * z - fresta, b.altura * z - fresta];
    retangulo(CORES[b.tipo], x, y, ...terreno);
    const m = Math.max(1.5, z * 0.1);
    const [tx, ty, tl, ta] = [x + m, y + m, terreno[0] - 2 * m, terreno[1] - 2 * m];
    if (b.tipo === TIPOS.indexOf('Industria')) fabrica(b, tx, ty, tl, ta, z);
    else if (b.tipo === TIPOS.indexOf('Comercio')) loja(b, tx, ty, tl, ta, z);
    else if (b.padrao === 1) predioAlto(b, tx, ty, tl, ta, z);
    else casa(b, tx, ty, tl, ta, z);
    retangulo(`rgba(0,0,0,${0.28 * cheia})`, tx, ty, tl, ta);
    // De longe os pontos saem menores, para o telhado continuar reconhecível.
    pontos(b.nivel, tx + tl / 2, ty, z < 20 ? 0 : z);
  }

  /** Telhado de duas águas, com a cumeeira no lado comprido; na de quatro lotes, quatro águas. */
  function casa(b, x, y, l, a, z) {
    const [mx, my, fx, fy] = [x + l / 2, y + a / 2, x + l, y + a];
    ctx.beginPath();
    if (b.largura === 2 && b.altura === 2) {
      poligono('#e08552', x, y, fx, y, mx, my);
      poligono('#c96a3f', x, y, mx, my, x, fy);
      poligono('#ac5030', fx, y, fx, fy, mx, my);
      poligono('#8c3a22', x, fy, mx, my, fx, fy);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(fx, fy);
      ctx.moveTo(fx, y);
      ctx.lineTo(x, fy);
    } else if (l >= a) {
      retangulo('#d97a4a', x, y, l, a / 2);
      retangulo('#9c4128', x, my, l, a / 2);
      ctx.moveTo(x, my);
      ctx.lineTo(fx, my);
    } else {
      retangulo('#d97a4a', x, y, l / 2, a);
      retangulo('#9c4128', mx, y, l / 2, a);
      ctx.moveTo(mx, y);
      ctx.lineTo(mx, fy);
    }
    ctx.strokeStyle = '#ffd9bd';
    ctx.lineWidth = Math.max(1, z / 24);
    ctx.stroke();
    contorno('#4a1d10', 1, x, y, l, a);
  }

  /** Janelas em grade, duas por lote em cada direção. */
  function janelas(cor, b, x, y, l, a) {
    const [colunas, linhas] = [2 * b.largura, 2 * b.altura];
    const [dx, dy] = [l / colunas, a / linhas];
    for (let i = 0; i < colunas; i++) {
      for (let j = 0; j < linhas; j++) retangulo(cor, x + (i + 0.25) * dx, y + (j + 0.25) * dy, dx / 2, dy / 2);
    }
  }

  const bordaGrossa = (z) => Math.max(1.5, z * 0.09);

  /** Prédio de moradia: laje escura, borda grossa e janelas acesas. */
  function predioAlto(b, x, y, l, a, z) {
    const e = bordaGrossa(z);
    retangulo('#4a5872', x, y, l, a);
    janelas('#ffe28a', b, x + e, y + e, l - 2 * e, a - 2 * e);
    contorno('#10141f', e, x, y, l, a);
  }

  /** Laje clara com toldo listrado de azul embaixo; a alta tem borda grossa e janelas. */
  function loja(b, x, y, l, a, z) {
    const toldo = Math.max(3, z * 0.22);
    retangulo('#f7f4ec', x, y, l, a);
    if (b.padrao === 1) {
      const e = bordaGrossa(z);
      janelas('#4d7fb8', b, x + e, y + e, l - 2 * e, a - e - toldo);
      contorno('#10141f', e, x, y, l, a);
    } else {
      contorno('#37474f', 1, x, y, l, a);
    }
    const listra = l / (4 * b.largura + 1);
    retangulo('#1565c0', x, y + a - toldo, l, toldo);
    for (let n = 1; n < 4 * b.largura + 1; n += 2) retangulo('#fff', x + n * listra, y + a - toldo, listra, toldo);
  }

  /** Telhado em faixas e uma chaminé; nos níveis 2 e 3, duas. */
  function fabrica(b, x, y, l, a, z) {
    const faixas = 3 * b.largura;
    retangulo('#a9adb5', x, y, l, a);
    for (let n = 0; n < faixas; n++) retangulo('#696e79', x + ((n + 0.5) * l) / faixas, y, l / faixas / 2, a);
    contorno('#2b2e35', 1, x, y, l, a);
    const raio = Math.max(1.8, z * 0.13);
    for (let n = 0; n < Math.min(2, b.nivel); n++) {
      ctx.beginPath();
      ctx.arc(x + l - raio - 0.5 - n * (2 * raio + 0.5), y + a - raio - 0.5, raio, 0, 2 * Math.PI);
      ctx.fillStyle = '#b3261e';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + l - raio - 0.5 - n * (2 * raio + 0.5), y + a - raio - 0.5, raio * 0.4, 0, 2 * Math.PI);
      ctx.fillStyle = '#222';
      ctx.fill();
    }
  }

  /** O nível do lote no alto dele: pontos escuros com aro branco, acima da letra. */
  function pontos(quantos, meio, topo, z) {
    const raio = z ? Math.max(1.5, z * 0.07) : 1;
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

  // Toda chamada dos veículos passa por aqui, inclusive as do próprio quadro seguinte.
  const pintarTransito = () => medir('veiculos', pintarVeiculos);

  function pintarVeiculos() {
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
    // Carros só de perto, e fora dos mapas dos serviços; ficam por baixo dos veículos de socorro.
    const comCarros = !webgl && z >= 8 && !semMovimento.matches && (!camada || camada.tipo === 'Transito');
    const velocidade = transito.duracao ? 1000 / transito.duracao : 0;
    const andando = comCarros ? carros.desenhar(por_cima, { agora, velocidade, ox, oy, z, w, h }) : [];
    const veiculos = [];
    const fases = [];
    let vivos = false;
    // Com o motor, os veículos e os carros são desenhados por ele, e este canvas fica vazio.
    for (const { tipo, saida, chegada, volta, caminho, alvo = caminho.at(-1) } of webgl ? [] : transito.lista) {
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
        const base = dados.predios.find((p) => p.tipo === tipo && !funerario(p) && encosta(p, caminho[0]));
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
    // Com o motor, estes `data-*` vêm dele.
    if (!webgl) {
      animados.dataset.carros = andando.length;
      animados.dataset.carro = andando[0] ?? '';
      animados.dataset.veiculos = veiculos.join(' ');
      animados.dataset.fases = fases.join(' ');
    }
    animados.dataset.quadros = ++quadros;
    if ((vivos && f < 1 && velocidade) || (comCarros && carros.quantos() && velocidade)) quadro = requestAnimationFrame(pintarTransito);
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
        JSON.stringify(novos.canteiros) === JSON.stringify(dados.canteiros) &&
        String(novos.vazao) === String(dados.vazao) &&
        String(novos.adutoras) === String(dados.adutoras);
      dados = novos;
      if (igual) return;
      const { grade: _, ...semGrade } = novos;
      // A grade vai antes, para o motor copiá-la na mensagem `mapa`.
      medir('cena', () => motorDe()?.grade(dados.grade));
      cena({ op: 'mapa', ...semGrade });
      construcoes = formas(dados.grade, LADO, CAMPOS);
      cobertas = new Uint8Array(LADO * LADO);
      for (const b of construcoes) {
        for (let l = b.linha; l < b.linha + b.altura; l++) cobertas.fill(1, l * LADO + b.coluna, l * LADO + b.coluna + b.largura);
      }
      redesenhar();
    },
    marcar(nova) {
      if (JSON.stringify(nova) === JSON.stringify(marca)) return;
      marca = nova;
      redesenhar();
    },
    sobrepor(nova) {
      if (JSON.stringify(nova) === JSON.stringify(camada)) return;
      camada = nova;
      cena({ op: 'camada', camada: nova ?? null });
      redesenhar();
    },
    /** Se o motor desenha os carros. */
    motor: Boolean(webgl),
    /** Os trechos com viagens e quantos carros andam neles; `animar` desenha. */
    carros(ruas, quantos, fluxo) {
      // As ruas vêm do fluxo da cidade aberta; o motor move os carros ele mesmo.
      if (webgl) medir('cena', () => motorDe()?.carros(fluxo));
      else carros.definir(ruas, quantos);
    },
    /** Viagens do dia que começa em `hora`; o dia passa em `duracao` ms, ou está parado (0). */
    animar(hora, lista, duracao) {
      const agora = performance.now();
      cena({ op: 'transito', hora, lista, duracao, agora });
      if (hora !== transito.hora || duracao !== transito.duracao) {
        // Dia novo recomeça; pausar e soltar continuam de onde estava.
        const de = hora === transito.hora ? fracao(agora) : 0;
        transito = { hora, lista, de, inicio: agora, duracao };
      } else transito.lista = lista;
      // Com o motor, o quadro inteiro é refeito na hora: os veículos estão nele.
      if (webgl && dados.grade.length) desenhar();
      else pintarTransito();
    },
    /** Leva o ponto ao centro; com `raio`, afasta até o círculo caber na largura. */
    centrarEm(x, y, raio) {
      if (raio) vista.z = Math.min(vista.z, canvas.clientWidth / (2 * raio + 1));
      Object.assign(vista, { x, y });
      canvas.dataset.centro = `${x},${y}`;
      enquadrar();
    },
    /** Se não há rio à vista, leva a câmera à margem mais perto do centro. */
    mostrarRio() {
      const [meiaL, meiaA] = [canvas.clientWidth / 2 / vista.z, canvas.clientHeight / 2 / vista.z];
      let perto = null;
      for (let l = 0; l < LADO; l++) {
        for (let c = 0; c < LADO; c++) {
          if (tipoEm(l, c) !== 'Agua') continue;
          const [dx, dy] = [c + 0.5 - vista.x, l + 0.5 - vista.y];
          // À vista com folga para o prédio 2 × 2 caber ao lado.
          if (Math.abs(dx) < meiaL - 2 && Math.abs(dy) < meiaA - 2) return;
          const d = Math.hypot(dx, dy);
          if (!perto || d < perto.d) perto = { d, x: c + 0.5, y: l + 0.5 };
        }
      }
      if (perto) this.centrarEm(perto.x, perto.y);
    },
    centralizar() {
      Object.assign(vista, { x: 49, y: 50, z: 32 });
      enquadrar();
    },
  };
}
