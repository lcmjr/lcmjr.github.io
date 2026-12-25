// Traduz a área desenhada com uma ferramenta na lista de comandos do núcleo.
import { GRUPOS } from './textos.js?v=6e0c5b3';
import { LADO } from './mapa.js?v=6e0c5b3';

/** A rua reta que passa pela célula (a mais comprida das duas direções), ou nada fora da rua. */
export function ruaInteira(linha, coluna, celula) {
  const rua = (l, c) => l >= 0 && c >= 0 && l < LADO && c < LADO && ['Rua', 'Ponte'].includes(celula(l, c));
  if (!rua(linha, coluna)) return null;
  const ate = (dl, dc) => {
    let n = 0;
    while (rua(linha + dl * (n + 1), coluna + dc * (n + 1))) n++;
    return n;
  };
  const [cima, baixo, antes, depois] = [ate(-1, 0), ate(1, 0), ate(0, -1), ate(0, 1)];
  return antes + depois >= cima + baixo
    ? { l0: linha, c0: coluna - antes, l1: linha, c1: coluna + depois }
    : { l0: linha - cima, c0: coluna, l1: linha + baixo, c1: coluna };
}

/** A subestação e a linha que o aviso sugere: as duas juntas, numa lista só (ou nada sai). */
export function obraDeLuzComandos({ usina, subestacao }) {
  const [linha, coluna] = subestacao;
  return [
    { ConstruirModelo: { linha, coluna, modelo: 'Subestacao' } },
    { Linha: { de: usina, ate: subestacao } },
  ];
}

/** Tipo de via do núcleo para a ferramenta de rua; a mão única segue o sentido do arrasto. */
const VIAS = ['rua', 'Avenida', 'MaoUnica', 'Rotatoria'];
function viaDe(ferramenta, sentido) {
  if (ferramenta === 'rua') return 0;
  if (ferramenta === 'Avenida') return 1;
  if (ferramenta === 'Rotatoria') return 6;
  // Norte, leste, sul e oeste: 2 a 5. Sem arrasto (um toque), leste.
  const [dl, dc] = sentido ?? [0, 0];
  if (dl < 0) return 2;
  if (dl > 0) return 4;
  if (dc < 0) return 5;
  return 3;
}

/** Ignora o que já está como pedido ou não serve; o núcleo decide o resto. */
export function comandosDe(ferramenta, area, celula, padraoDe, predios, canteiros, adutoras) {
  const { l0, c0, l1, c1 } = area;
  if (GRUPOS.obras.includes(ferramenta)) {
    return [{ ConstruirObra: { linha: l0, coluna: c0, obra: ferramenta } }];
  }
  // A linha vem de dois toques: a usina (l0, c0) e a subestação (l1, c1).
  if (ferramenta === 'Linha') return [{ Linha: { de: [l0, c0], ate: [l1, c1] } }];
  if (['Captacao', 'Reservatorio', 'Despejo', 'Tratamento', 'Cemiterio', 'Crematorio', 'Carvao', 'Eolica', 'Parque', 'Garagem', 'Manutencao', 'Subestacao', 'Aterro', 'Incinerador'].includes(ferramenta)) {
    return [{ ConstruirModelo: { linha: l0, coluna: c0, modelo: ferramenta } }];
  }
  if (ferramenta.startsWith('Bairro')) {
    // "Apagar" é o bairro 0: tira o bairro da área toda.
    const bairro = ferramenta === 'BairroApagar' ? 0 : Number(ferramenta.slice('Bairro'.length));
    const comandos = [];
    for (let linha = l0; linha <= l1; linha++) {
      for (let coluna = c0; coluna <= c1; coluna++) comandos.push({ PintarBairro: { linha, coluna, bairro } });
    }
    return comandos;
  }
  if (ferramenta !== 'Adutora' && GRUPOS.predios.includes(ferramenta)) {
    return [{ Construir: { linha: l0, coluna: c0, tipo: ferramenta } }];
  }
  const celulas = [];
  for (let linha = l0; linha <= l1; linha++) {
    for (let coluna = c0; coluna <= c1; coluna++) celulas.push({ linha, coluna });
  }
  const tipo = ({ linha, coluna }) => celula(linha, coluna);
  // A ferramenta de alta densidade tem o sufixo "Alta" (padrão 1); a de escritório, "Escritorio" (2);
  // a da fazenda, na indústria, "Fazenda" (1); a da fábrica de alimentos, na indústria, "Alimentos" (2);
  // a de hotel, "Hotel" (3);
  // a madeireira (3) e a fábrica de móveis (4).
  const zona = ferramenta.replace(/(Alta|Escritorio|Hotel|Fazenda|Alimentos|Madeireira|Moveis)$/, '');
  const padrao = { IndustriaAlimentos: 2, ComercioEscritorio: 2, ComercioHotel: 3, IndustriaMadeireira: 3, IndustriaMoveis: 4 }[ferramenta] ?? Number(zona !== ferramenta);
  let comandos;
  if (VIAS.includes(ferramenta)) {
    // Rua ou ponte que já tem outra via: troca o tipo; a mesma via não entra.
    const via = viaDe(ferramenta, area.sentido);
    comandos = celulas
      .filter((p) => {
        if (['Rua', 'Ponte'].includes(tipo(p))) return padraoDe(p.linha, p.coluna) !== via;
        return ['Livre', 'Agua', ...GRUPOS.zonas].includes(tipo(p));
      })
      .map((p) => ({ AbrirRua: { ...p, via } }));
  } else if (ferramenta === 'Adutora') {
    const ja = new Set(adutoras);
    comandos = celulas
      .filter((p) => ['Rua', 'Ponte'].includes(tipo(p)) && !ja.has(p.linha * LADO + p.coluna))
      .map((p) => ({ PorAdutora: p }));
  } else if (ferramenta === 'Demolir') {
    comandos = celulas
      .filter((p) => !['Livre', 'Agua', 'Predio', 'Obra'].includes(tipo(p)))
      .map((p) => ({ Demolir: p }));
    // Um comando por prédio, por mais células que a área pegue.
    for (const p of predios) {
      const dentro = p.linha <= l1 && p.linha + 1 >= l0 && p.coluna <= c1 && p.coluna + 1 >= c0;
      if (dentro && p.tipo !== 'Prefeitura') {
        comandos.push({ Demolir: { linha: p.linha, coluna: p.coluna } });
      }
    }
    for (const o of canteiros) {
      const dentro = o.linha <= l1 && o.linha + o.lado > l0 && o.coluna <= c1 && o.coluna + o.lado > c0;
      if (dentro) comandos.push({ Demolir: { linha: o.linha, coluna: o.coluna } });
    }
  } else {
    comandos = celulas
      .filter((p) => ['Livre', ...GRUPOS.zonas].includes(tipo(p)))
      .filter((p) => tipo(p) !== zona || padraoDe(p.linha, p.coluna) !== padrao)
      .map((p) => ({ Zonear: { ...p, zona, padrao } }));
  }
  if (comandos.length) return comandos;
  // Nada sobrou: manda uma célula para o núcleo dizer o motivo.
  const serve = ferramenta === 'Adutora' ? (c) => ['Rua', 'Ponte'].includes(tipo(c)) : (c) => tipo(c) !== 'Livre';
  const p = celulas.find(serve) ?? celulas[0];
  if (VIAS.includes(ferramenta)) return [{ AbrirRua: { ...p, via: viaDe(ferramenta, area.sentido) } }];
  if (ferramenta === 'Demolir') return [{ Demolir: p }];
  if (ferramenta === 'Adutora') return [{ PorAdutora: p }];
  return [{ Zonear: { ...p, zona, padrao } }];
}
