// Eventos: o cartão com as respostas, cada uma com o preço à vista.
import { ganhosECustos } from './politicas.js?v=6e0c5b3';
import { CURTOS, EVENTOS, RESPOSTAS, dinheiro, porMes, meses, moradores, frase } from './textos.js?v=6e0c5b3';

const CAUSA = {
  Surto: 'Os hospitais ficaram sem leito por dois meses: há 50% mais doentes.',
  Festival: 'A cidade está satisfeita e pode receber um festival.',
  Fabrica: 'Mercado fraco: a fábrica ameaça fechar.',
  Empresa: 'Uma empresa quer usar os lotes livres.',
  Familias: 'Famílias da vizinha querem morar aqui.',
};
// Efeitos que não são multiplicadores da tabela de políticas.
const SEM_MULTIPLICADOR = {
  DarAumento: 'Manutenção do serviço 10% maior, por 12 meses.',
  VoltarVerba: 'O serviço volta à verba normal.',
  Resistir: 'O serviço atende metade, por 3 meses.',
};

const causa = (aberto) =>
  aberto.evento === 'Greve'
    ? `Greve em ${CURTOS[aberto.servico]}: verba econômica há muito tempo.`
    : CAUSA[aberto.evento];

const efeitoDaResposta = (r, mudancas) => {
  if (r.nome === 'Acolher' || r.nome === 'AcolherMetade') return `Chegam ${moradores(r.moradores)} de uma vez.`;
  if (SEM_MULTIPLICADOR[r.nome]) return SEM_MULTIPLICADOR[r.nome];
  return mudancas.length ? `${frase(mudancas.join(', '))}, por ${meses(r.dura)}.` : 'Nada muda.';
};

export function painelDoEvento({ eventos }) {
  const { aberto } = eventos;
  if (!aberto) return ['Evento', '<p>Este evento já passou.</p>'];
  const cartoes = aberto.respostas.map((r) => {
    const [ganhos, custos] = ganhosECustos(r);
    const mudancas = [...custos, ...ganhos];
    const efeito = efeitoDaResposta(r, mudancas);
    const agora = [r.custo && `paga ${dinheiro(r.custo)} agora`, r.muda && `receita ${porMes(r.muda)}`].filter(Boolean);
    return `<section class="politica"><h3>${RESPOSTAS[r.nome]}</h3><p>${efeito}</p>
      ${agora.length ? `<p>Com a cidade de agora: ${agora.join(', ')}.</p>` : ''}
      ${r.erro ? `<p class="negativo">${frase(r.erro)}.</p>` : ''}
      <button class="principal" data-acao="responder" data-resposta="${r.nome}"${r.erro ? ' disabled' : ''}>${RESPOSTAS[r.nome]}</button></section>`;
  });
  return [
    EVENTOS[aberto.evento],
    `<p>${causa(aberto)}</p>${cartoes.join('')}
    <p>Sem resposta em ${meses(aberto.meses)}, vale “${RESPOSTAS[aberto.sem_resposta]}”.</p>`,
  ];
}
