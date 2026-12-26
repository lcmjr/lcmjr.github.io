// Carrega o wasm e troca JSON com ele pelo buffer. São duas instâncias: a da página só tem o motor de
// desenho; a cidade fica na do worker (worker.js), para o dia não travar a tela.
export async function carregarPonte() {
  const resposta = await fetch(new URL('jogo.wasm?v=eae40da', import.meta.url));
  if (!resposta.ok) throw new Error(`jogo.wasm: ${resposta.status}`);
  const { module, instance } = await WebAssembly.instantiate(await resposta.arrayBuffer());
  return { ponte: ponteDe(instance), chamar: criarCliente(module) };
}

/** `chamar(mensagem)` devolve a Promise da resposta do worker; `body[data-ocupado]` enquanto há pedido aberto. */
function criarCliente(modulo) {
  const worker = new Worker(new URL('worker.js?v=eae40da', import.meta.url), { type: 'module' });
  const abertos = new Map();
  let ultimo = 0;
  let falha;
  const marcar = () => document.body.toggleAttribute('data-ocupado', abertos.size > 0);
  worker.onmessage = ({ data: { id, resposta, erro } }) => {
    const pedido = abertos.get(id);
    if (!pedido) return;
    abertos.delete(id);
    marcar();
    if (erro) pedido.reject(new Error(erro));
    else pedido.resolve(resposta);
  };
  worker.onerror = (evento) => {
    falha = new Error(evento.message || 'o worker não carregou');
    for (const pedido of abertos.values()) pedido.reject(falha);
    abertos.clear();
    marcar();
  };
  worker.postMessage({ modulo });
  return (mensagem) =>
    new Promise((resolve, reject) => {
      if (falha) return reject(falha);
      abertos.set(++ultimo, { resolve, reject });
      marcar();
      worker.postMessage({ ...mensagem, id: ultimo });
    });
}

const ENCODER = new TextEncoder();
const DECODER = new TextDecoder();

export function ponteDe(instance) {
  const x = instance.exports;
  // Sempre uma visão nova: a memória pode crescer a cada chamada.
  const bytes = (inicio, tamanho) => new Uint8Array(x.memory.buffer, inicio, tamanho);

  return {
    grade() {
      const tamanho = x.grade();
      return bytes(x.saida() >>> 0, tamanho).slice();
    },
    /** Entrega ao motor a grade da cidade (7 bytes por célula); ele a guarda para a próxima mensagem `mapa`. */
    gradeDoMotor(grade) {
      const onde = x.entrada(grade.length) >>> 0;
      if (!onde) return;
      bytes(onde, grade.length).set(grade);
      x.grade_do_motor();
    },
    /** A mensagem `carros` da cidade, pronta, em bytes. */
    fluxo() {
      const tamanho = x.fluxo() >>> 0;
      return bytes(x.saida() >>> 0, tamanho).slice();
    },
    /** Passa o fluxo da cidade ao motor sem ler o JSON aqui; devolve o texto do erro, ou nulo. */
    carros(mensagem) {
      const tamanho = mensagem.length;
      const onde = x.entrada(tamanho) >>> 0;
      if (!onde) return 'mensagem grande demais';
      bytes(onde, tamanho).set(mensagem);
      const erro = x.cena() >>> 0;
      return erro ? DECODER.decode(bytes(x.saida() >>> 0, erro)) : null;
    },
    /** Uma ação da página (`{acao, ambiente}`): a resposta do Rust, já lida (o worker chama). */
    agir(mensagem) {
      const texto = ENCODER.encode(JSON.stringify(mensagem));
      const onde = x.entrada(texto.length) >>> 0;
      if (!onde) return { erro: 'arquivo grande demais' };
      bytes(onde, texto.length).set(texto);
      const tamanho = x.agir() >>> 0;
      return JSON.parse(DECODER.decode(bytes(x.saida() >>> 0, tamanho)));
    },
    /** A rua inteira de (linha, coluna) na grade dada, ou nulo fora da rua. Quem chama é a página, que tem a grade. */
    ruaInteira(grade, linha, coluna) {
      const onde = x.entrada(grade.length) >>> 0;
      if (!onde) return null;
      bytes(onde, grade.length).set(grade);
      const tamanho = x.rua_inteira(linha, coluna) >>> 0;
      return tamanho ? JSON.parse(DECODER.decode(bytes(x.saida() >>> 0, tamanho))) : null;
    },
    /** A forma do gesto da ferramenta ('linha', 'retangulo', 'predio'), ou nulo se o toque não marca área. */
    forma(ferramenta) {
      const texto = ENCODER.encode(ferramenta ?? '');
      const onde = x.entrada(texto.length) >>> 0;
      if (!onde) return null;
      bytes(onde, texto.length).set(texto);
      const tamanho = x.forma() >>> 0;
      return tamanho ? DECODER.decode(bytes(x.saida() >>> 0, tamanho)) : null;
    },
    /** Mensagem do motor; devolve o texto do erro, ou nulo. */
    cena(mensagem) {
      const texto = ENCODER.encode(JSON.stringify(mensagem));
      const onde = x.entrada(texto.length) >>> 0;
      if (!onde) return 'mensagem grande demais';
      bytes(onde, texto.length).set(texto);
      const tamanho = x.cena() >>> 0;
      return tamanho ? DECODER.decode(bytes(x.saida() >>> 0, tamanho)) : null;
    },
    /** Bits: 1 se a lista fixa mudou, 2 se há animação. */
    quadro(vista, largura, altura, dpr, agora, semMovimento) {
      return x.quadro(vista.x, vista.y, vista.z, largura, altura, dpr, agora, semMovimento ? 1 : 0) >>> 0;
    },
    /** Os `data-*` do que está desenhado, para o teste de tela. */
    desenhado() {
      const tamanho = x.desenhado() >>> 0;
      return JSON.parse(DECODER.decode(bytes(x.saida() >>> 0, tamanho)));
    },
    /** As peças da lista (0 fixa, 1 viva) em bytes: 56 por peça. */
    lista(qual) {
      return bytes(x.itens(qual) >>> 0, x.quantos(qual) * 56);
    },
    /** Se a célula `i` (linha * LADO + coluna) tem semáforo agora; sempre falso sem o motor com carros. */
    semaforo(i) {
      return x.semaforo(i) === 1;
    },
  };
}
