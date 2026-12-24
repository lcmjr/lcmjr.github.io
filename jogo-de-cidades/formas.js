// Quais lotes viram uma construção só. Função pura da grade: não desenha nada.

// Os dois pares deitados e os dois em pé, nas posições do bloco: 0 1 em cima, 2 3 embaixo.
const DEITADOS = [[0, 1], [2, 3]];
const EM_PE = [[0, 2], [1, 3]];

/**
 * grade: `campos` bytes por célula (tipo, ocupação, ligada, padrão e nível) de um mapa lado × lado.
 * Devolve [{ linha, coluna, altura, largura, tipo, padrao, nivel, ocupacao }], a ocupação somada.
 * Lote de zona ocupado e com rua fica em exatamente uma construção; os outros, em nenhuma.
 */
export function formas(grade, lado, campos) {
  const saida = [];
  // Blocos fixos de 2 × 2: lotes só se juntam dentro do bloco.
  for (let l = 0; l < lado; l += 2) {
    for (let c = 0; c < lado; c += 2) {
      const celulas = [[l, c], [l, c + 1], [l + 1, c], [l + 1, c + 1]];
      // Chaves iguais se juntam; 0 é sem construção, ou já usado.
      const chaves = celulas.map(([y, x]) => {
        if (y >= lado || x >= lado) return 0;
        const i = (y * lado + x) * campos;
        const [tipo, ocupacao, ligada, padrao, nivel] = [grade[i], grade[i + 1], grade[i + 2], grade[i + 3], grade[i + 4]];
        // Moradia, comércio e indústria são os tipos 3, 4 e 5 de TIPOS.
        return tipo >= 3 && tipo <= 5 && ocupacao > 0 && ligada ? tipo * 100 + padrao * 10 + nivel : 0;
      });
      if (!chaves.some(Boolean)) continue;
      const juntar = (posicoes, altura, largura) => {
        const chave = chaves[posicoes[0]];
        const [linha, coluna] = celulas[posicoes[0]];
        saida.push({
          linha,
          coluna,
          altura,
          largura,
          tipo: Math.floor(chave / 100),
          padrao: Math.floor(chave / 10) % 10,
          nivel: chave % 10,
          ocupacao: posicoes.reduce((soma, n) => soma + grade[(celulas[n][0] * lado + celulas[n][1]) * campos + 1], 0),
        });
        for (const n of posicoes) chaves[n] = 0;
      };
      if (chaves[0] % 10 === 3 && chaves.every((k) => k === chaves[0])) {
        juntar([0, 1, 2, 3], 2, 2);
        continue;
      }
      // Como num xadrez, os blocos alternam entre tentar primeiro os deitados ou os em pé.
      const pares = (l + c) % 4 === 0 ? [...DEITADOS, ...EM_PE] : [...EM_PE, ...DEITADOS];
      for (const [a, b] of pares) {
        if (chaves[a] % 10 >= 2 && chaves[a] === chaves[b]) {
          const deitado = b === a + 1;
          juntar([a, b], deitado ? 1 : 2, deitado ? 2 : 1);
        }
      }
      for (let n = 0; n < 4; n++) if (chaves[n]) juntar([n], 1, 1);
    }
  }
  return saida;
}
