// Carrega o wasm e troca JSON com ele pelo buffer.
export async function carregarPonte() {
  const resposta = await fetch(new URL('jogo.wasm?v=6fd98f5', import.meta.url));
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
    /** Entrega ao motor a grade da cidade (3 bytes por célula); ele a guarda para a próxima mensagem `mapa`. */
    gradeDoMotor(grade) {
      const onde = x.entrada(grade.length) >>> 0;
      if (!onde) return;
      bytes(onde, grade.length).set(grade);
      x.grade_do_motor();
    },
    /** Passa o fluxo da cidade ao motor sem ler o JSON aqui; devolve o texto do erro, ou nulo. */
    carros() {
      const tamanho = x.fluxo() >>> 0;
      // Cópia: `entrada` reaproveita o mesmo buffer.
      const mensagem = bytes(x.saida() >>> 0, tamanho).slice();
      const onde = x.entrada(tamanho) >>> 0;
      if (!onde) return 'mensagem grande demais';
      bytes(onde, tamanho).set(mensagem);
      const erro = x.cena() >>> 0;
      return erro ? new TextDecoder().decode(bytes(x.saida() >>> 0, erro)) : null;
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
