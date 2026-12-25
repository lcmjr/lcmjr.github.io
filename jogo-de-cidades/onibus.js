// Ônibus: o traçado de uma linha nova e os painéis e a camada do mapa Ônibus.
import { LADO } from './mapa.js?v=6e0c5b3';
import { dinheiro } from './textos.js?v=6e0c5b3';

/** O que está sendo planejado: paradas (células, em ordem) ou nulo; erro e aviso são textos. */
export const planejamento = { paradas: null, erro: null, aviso: null };

// As cores de `CORES_DAS_LINHAS` no núcleo do motor, pelo número da linha.
const CORES = [0xe53935, 0x1e88e5, 0x43a047, 0xfb8c00, 0x8e24aa, 0x00acc1, 0x6d4c41, 0xd81b60];
const cor = (n) => `#${CORES[n % CORES.length].toString(16).padStart(6, '0')}`;

export const planejando = () => planejamento.paradas !== null;
export const comecar = () => Object.assign(planejamento, { paradas: [], erro: null });
export const cancelar = () => Object.assign(planejamento, { paradas: null, erro: null });
export const desfazer = () => planejamento.paradas?.pop();
export const acrescentar = (celula) => {
  planejamento.paradas.push(celula);
  planejamento.erro = null;
};

/** O comando de criar a linha com as paradas planejadas, como o núcleo lê. */
export const comandoDaLinha = () => ({
  CriarLinha: { paradas: planejamento.paradas.map((i) => [Math.floor(i / LADO), i % LADO]) },
});

let contagem = null; // quantas linhas havia na última vez
let apagando = false; // a linha que some foi apagada pela pessoa

/** Uma linha que some sem ser apagada foi tirada pela demolição de uma rua. */
export function conferirLinhas(onibus) {
  const n = onibus.linhas.length;
  if (contagem !== null && n < contagem && !apagando) {
    planejamento.aviso = 'Uma linha sumiu: a rua de uma parada foi demolida.';
  }
  contagem = n;
  apagando = false;
}
export const marcarApagando = () => {
  apagando = true;
};

/** A camada do mapa Ônibus: a rota e as paradas de cada linha, e os lotes ao alcance da parada escolhida. */
export function camadaDeOnibus(onibus, lotes = []) {
  return {
    tipo: 'Onibus',
    descobertos: [],
    linhas_de_onibus: onibus.linhas.map((l, n) => ({ cor: n, rota: l.rota, paradas: l.paradas })),
    origens: lotes,
  };
}

const botoes = (html) => `<div class="botoes">${html}</div>`;

/** O painel do mapa Ônibus: a garagem, as linhas e, enquanto planeja, o traçado. */
export function painelDeOnibus(onibus) {
  const { garagens, onibus_total: usados, onibus_cabem: cabem, linhas, max_linhas: maximo } = onibus;
  const avisos = [planejamento.erro, planejamento.aviso].filter(Boolean)
    .map((texto) => `<p class="negativo">${texto}</p>`).join('');
  const resumo = `<p>Garagens prontas: ${garagens}. Ônibus na rua: ${usados} de ${cabem}.</p>`;
  if (!onibus.ativo && garagens === 0) {
    return ['Ônibus', `<p>Uma garagem libera as linhas. Ela sai com ${onibus.desbloqueio.toLocaleString('pt-BR')} moradores.</p>`];
  }
  let acao;
  if (planejando()) {
    const n = planejamento.paradas.length;
    acao = `<p>Toque nas ruas, na ordem da linha: ${n} ${n === 1 ? 'parada' : 'paradas'}.</p>` +
      botoes(`<button data-acao="onibus-desfazer">Desfazer</button>
        <button data-acao="onibus-cancelar">Cancelar</button>
        <button class="principal" data-acao="onibus-confirmar" ${n < 2 ? 'disabled' : ''}>Confirmar</button>`);
  } else {
    const cheia = linhas.length >= maximo;
    acao = botoes(`<button class="principal" data-acao="onibus-nova" ${garagens === 0 || cheia ? 'disabled' : ''}>Nova linha</button>`);
  }
  const lista = linhas.map((l, n) => `<section class="onibus-linha">
      <h3><i style="background:${cor(n)}"></i> Linha ${n + 1}</h3>
      <p>${l.passageiros.toLocaleString('pt-BR')} passageiros no mês de ${l.demanda.toLocaleString('pt-BR')} que querem ônibus · lotação ${l.lotacao}%</p>
      <p>Saldo do mês: ${dinheiro(l.saldo)} (tarifa menos ${l.onibus} ônibus × $60).</p>
      ${botoes(`<button data-acao="onibus-menos" data-n="${n}" ${l.onibus === 0 ? 'disabled' : ''} aria-label="Tirar um ônibus da linha ${n + 1}">−</button>
        <span>${l.onibus} ônibus</span>
        <button data-acao="onibus-mais" data-n="${n}" aria-label="Pôr um ônibus na linha ${n + 1}">+</button>
        <button data-acao="onibus-apagar" data-n="${n}">Apagar</button>`)}
    </section>`).join('');
  return ['Ônibus', `${resumo}${avisos}${acao}${lista || '<p>Nenhuma linha ainda.</p>'}`];
}

/** O painel de uma parada: quantos embarcam nela e quantos lotes ela atende a pé. */
export function painelDaParada(onibus, celula, lotes = []) {
  const n = onibus.linhas.findIndex((l) => l.paradas.includes(celula));
  if (n < 0) return null;
  const l = onibus.linhas[n];
  const embarques = l.embarques[l.paradas.indexOf(celula)] ?? 0;
  const aviso = embarques === 0
    ? '<p class="negativo">Ninguém embarca aqui: não há moradia perto o bastante ou o caminho é longo.</p>'
    : '';
  return [`Parada da Linha ${n + 1}`,
    `<p>${embarques.toLocaleString('pt-BR')} embarcam aqui por mês.</p>${aviso}
     <p>${lotes.length} ${lotes.length === 1 ? 'lote' : 'lotes'} de moradia a pé desta parada, destacados no mapa.</p>`];
}
