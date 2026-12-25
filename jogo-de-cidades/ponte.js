// Carrega o wasm e troca JSON com ele pelo buffer.
export async function carregarPonte() {
  const resposta = await fetch(new URL('jogo.wasm?v=0cb973e', import.meta.url));
  if (!resposta.ok) throw new Error(`jogo.wasm: ${resposta.status}`);
  const { instance } = await WebAssembly.instantiate(await resposta.arrayBuffer());
  const x = instance.exports;
  // Sempre uma visão nova: a memória pode crescer a cada chamada.
  const bytes = (inicio, tamanho) => new Uint8Array(x.memory.buffer, inicio, tamanho);

  return {
    pedir(pedido) {
      const texto = new TextEncoder().encode(JSON.stringify(pedido));
      const onde = x.entrada(texto.length) >>> 0;
      if (!onde) return { erro: 'arquivo grande demais' };
      bytes(onde, texto.length).set(texto);
      const tamanho = x.pedir();
      return JSON.parse(new TextDecoder().decode(bytes(x.saida() >>> 0, tamanho)));
    },
    grade() {
      const tamanho = x.grade();
      return bytes(x.saida() >>> 0, tamanho).slice();
    },
    /** Mensagem do motor; devolve o texto do erro, ou nulo. */
    cena(mensagem) {
      const texto = new TextEncoder().encode(JSON.stringify(mensagem));
      const onde = x.entrada(texto.length) >>> 0;
      if (!onde) return 'mensagem grande demais';
      bytes(onde, texto.length).set(texto);
      const tamanho = x.cena() >>> 0;
      return tamanho ? new TextDecoder().decode(bytes(x.saida() >>> 0, tamanho)) : null;
    },
    /** Bits: 1 se a lista fixa mudou, 2 se há animação. */
    quadro(vista, largura, altura, dpr, agora, semMovimento) {
      return x.quadro(vista.x, vista.y, vista.z, largura, altura, dpr, agora, semMovimento ? 1 : 0) >>> 0;
    },
    /** Os `data-*` do que está desenhado, para o teste de tela. */
    desenhado() {
      const tamanho = x.desenhado() >>> 0;
      return JSON.parse(new TextDecoder().decode(bytes(x.saida() >>> 0, tamanho)));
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
