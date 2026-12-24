// Carrega o wasm e troca JSON com ele pelo buffer.
export async function carregarPonte() {
  const resposta = await fetch(new URL('jogo.wasm?v=21d6eda', import.meta.url));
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
  };
}
