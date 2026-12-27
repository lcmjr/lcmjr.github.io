// Mapa e gestos. Não sabe nada das regras: devolve células e áreas tocadas. Quem desenha é o motor (WebGL2).
import { medir } from './medidor.js?v=021b022';
import { criarMotor } from './motor.js?v=021b022';

export const LADO = 128;
/** Bytes por célula da grade: tipo, ocupação, ligada, padrão, nível, quanto cabe e bairro. */
export const CAMPOS = 7;
export const TIPOS = ['Livre', 'Agua', 'Rua', 'Moradia', 'Comercio', 'Industria', 'Predio', 'Ponte', 'Obra'];
const ZOOM_MAXIMO = 72;
const FOLGA_DO_TOQUE = 8;
const SEGURAR_MS = 500;

const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * opcoes.forma(): null (mover e tocar), 'linha', 'retangulo' ou 'predio'.
 * opcoes.tocar(linha, coluna) e opcoes.area({ l0, c0, l1, c1 }) recebem o resultado.
 * opcoes.segurar(linha, coluna), com o dedo parado, devolve a área a usar no lugar do desenho, ou nada.
 * opcoes.semPlaca() é chamada se o aparelho não tem WebGL2: o mapa fica em branco.
 */
export function criarMapa(canvas, animados, opcoes) {
  const webgl = canvas.getContext('webgl2', { antialias: false });
  if (!webgl) opcoes.semPlaca();
  // Sem cidade aberta o motor não desenha: o fundo do mapa fica por conta do CSS.
  if (webgl) canvas.style.background = '#24352a';
  // O motor nasce no primeiro uso, quando a ponte já carregou.
  let motor = null;
  const motorDe = () => (motor ||= webgl && opcoes.ponte() && criarMotor(webgl, canvas, opcoes.ponte(), redesenhar, opcoes.tema?.()));
  const cena = (mensagem) => medir('cena', () => motorDe()?.cena(mensagem));
  // Quem pede menos movimento não vê carros.
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  // Centro da vista em células (x = coluna, y = linha) e pixels CSS por célula.
  const vista = { x: 49, y: 50, z: 32 };
  const dedos = new Map();
  let dados = { grade: new Uint8Array(), predios: [], canteiros: [], vazao: [], sujeira: [], seco: 0, adutoras: [], terrenos: [] };
  let marca = null;
  // A marcação que o motor tem, para só mandar quando muda (inclui o rascunho do dedo).
  let marcaNoMotor = 'null';
  // Quando os `data-*` do motor foram gravados pela última vez.
  let escrito = 0;
  let camada = null; // { tipo, descobertos, raio, centro, faixas, origens }
  let tintaDeBairros = false;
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
    const area = { l0: Math.min(l, li), c0: Math.min(c, ci), l1: Math.max(l, li), c1: Math.max(c, ci) };
    // Na linha, o sentido do arrasto (início -> fim): a mão única aponta para ele.
    if (forma === 'linha') area.sentido = [Math.sign(l - li), Math.sign(c - ci)];
    return area;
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
    if (evento.altKey && !gesto.andou) {
      const { x, y } = noMapa(posicao(evento));
      if (x >= 0 && x < LADO && y >= 0 && y < LADO) opcoes.tocar(Math.floor(y), Math.floor(x), true);
    } else if (gesto.forma) {
      if (feito) opcoes.area(feito);
    } else if (!gesto.andou) {
      const { x, y } = noMapa(posicao(evento));
      if (x >= 0 && x < LADO && y >= 0 && y < LADO) opcoes.tocar(Math.floor(y), Math.floor(x), false);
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
    medir('mapa', desenharMotor);
  }

  /** O mapa é uma lista de peças para a placa. */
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

  const tipoEm = (l, c) => TIPOS[dados.grade[(l * LADO + c) * CAMPOS]];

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
      const gradeIgual =
        !novos.grade ||
        (novos.grade.length === dados.grade.length && novos.grade.every((v, i) => v === dados.grade[i]));
      const igual =
        gradeIgual &&
        JSON.stringify(novos.predios) === JSON.stringify(dados.predios) &&
        JSON.stringify(novos.canteiros) === JSON.stringify(dados.canteiros) &&
        String(novos.vazao) === String(dados.vazao) &&
        String(novos.sujeira) === String(dados.sujeira) &&
        String(novos.adutoras) === String(dados.adutoras) &&
        JSON.stringify(novos.terrenos) === JSON.stringify(dados.terrenos);
      dados = { ...novos, grade: novos.grade ?? dados.grade };
      if (igual) return;
      const { grade: _, ...semGrade } = novos;
      // A grade vai antes, para o motor copiá-la na mensagem `mapa`.
      if (novos.grade) medir('cena', () => motorDe()?.grade(novos.grade));
      cena({ op: 'mapa', ...semGrade });
      redesenhar();
    },
    marcar(nova) {
      if (JSON.stringify(nova) === JSON.stringify(marca)) return;
      marca = nova;
      redesenhar();
    },
    /** Troca o tema visual sem reiniciar a cidade. */
    trocarTema(tema) { motorDe()?.trocarTema(tema); redesenhar(); },
    /** Liga ou desliga a tinta dos bairros no terreno. */
    bairros(ativo) {
      if (ativo === tintaDeBairros) return;
      tintaDeBairros = ativo;
      cena({ op: 'bairros', ativo });
      redesenhar();
    },
    sobrepor(nova) {
      if (JSON.stringify(nova) === JSON.stringify(camada)) return;
      camada = nova;
      cena({ op: 'camada', camada: nova ?? null });
      redesenhar();
    },
    /** Os trechos com viagens e quantos carros andam neles; o motor move os carros ele mesmo. */
    carros(fluxo) {
      medir('cena', () => motorDe()?.carros(fluxo));
    },
    /** Viagens do dia que começa em `hora`; o dia passa em `duracao` ms, ou está parado (0). */
    animar(hora, lista, duracao) {
      cena({ op: 'transito', hora, lista, duracao, agora: performance.now() });
      // O quadro inteiro é refeito na hora: os veículos estão no motor.
      if (dados.grade.length) desenhar();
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
    seguir(x, y) {
      Object.assign(vista, { x, y });
      canvas.dataset.seguindo = `${x.toFixed(2)},${y.toFixed(2)}`;
      enquadrar();
    },
    pararDeSeguir() {
      delete canvas.dataset.seguindo;
    },
  };
}
