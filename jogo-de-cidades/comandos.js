// Traduz a área desenhada com uma ferramenta na lista de comandos do núcleo.
import { GRUPOS } from './textos.js?v=9e9787f';

/** Ignora o que já está como pedido ou não serve; o núcleo decide o resto. */
export function comandosDe(ferramenta, area, celula, padraoDe, predios) {
  const { l0, c0, l1, c1 } = area;
  if (ferramenta === 'Captacao' || ferramenta === 'Reservatorio') {
    return [{ ConstruirModelo: { linha: l0, coluna: c0, modelo: ferramenta } }];
  }
  if (GRUPOS.predios.includes(ferramenta)) {
    return [{ Construir: { linha: l0, coluna: c0, tipo: ferramenta } }];
  }
  const celulas = [];
  for (let linha = l0; linha <= l1; linha++) {
    for (let coluna = c0; coluna <= c1; coluna++) celulas.push({ linha, coluna });
  }
  const tipo = ({ linha, coluna }) => celula(linha, coluna);
  // A ferramenta de alta densidade é a zona com o sufixo "Alta".
  const zona = ferramenta.replace(/Alta$/, '');
  const padrao = Number(zona !== ferramenta);
  let comandos;
  if (ferramenta === 'rua') {
    comandos = celulas
      .filter((p) => ['Livre', 'Agua', ...GRUPOS.zonas].includes(tipo(p)))
      .map((p) => ({ AbrirRua: p }));
  } else if (ferramenta === 'Demolir') {
    comandos = celulas
      .filter((p) => !['Livre', 'Agua', 'Predio'].includes(tipo(p)))
      .map((p) => ({ Demolir: p }));
    // Um comando por prédio, por mais células que a área pegue.
    for (const p of predios) {
      const dentro = p.linha <= l1 && p.linha + 1 >= l0 && p.coluna <= c1 && p.coluna + 1 >= c0;
      if (dentro && p.tipo !== 'Prefeitura') {
        comandos.push({ Demolir: { linha: p.linha, coluna: p.coluna } });
      }
    }
  } else {
    comandos = celulas
      .filter((p) => ['Livre', ...GRUPOS.zonas].includes(tipo(p)))
      .filter((p) => tipo(p) !== zona || padraoDe(p.linha, p.coluna) !== padrao)
      .map((p) => ({ Zonear: { ...p, zona, padrao } }));
  }
  if (comandos.length) return comandos;
  // Nada sobrou: manda uma célula para o núcleo dizer o motivo.
  const p = celulas.find((c) => tipo(c) !== 'Livre') ?? celulas[0];
  if (ferramenta === 'rua') return [{ AbrirRua: p }];
  if (ferramenta === 'Demolir') return [{ Demolir: p }];
  return [{ Zonear: { ...p, zona, padrao } }];
}
