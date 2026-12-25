// Eventos: o cartão com as respostas, cada uma com o preço à vista.
import { ganhosECustos } from './politicas.js?v=2be18ae';
import { EVENTOS, RESPOSTAS, dinheiro, porMes, meses, frase } from './textos.js?v=2be18ae';

const CAUSA = {
  Surto: 'Os hospitais ficaram sem leito por dois meses: há 50% mais doentes.',
  Festival: 'A cidade está satisfeita e pode receber um festival.',
};

export function painelDoEvento({ eventos }) {
  const { aberto } = eventos;
  if (!aberto) return ['Evento', '<p>Este evento já passou.</p>'];
  const semResposta = aberto.evento === 'Surto' ? 'Esperar' : 'Recusar';
  const cartoes = aberto.respostas.map((r) => {
    const [ganhos, custos] = ganhosECustos(r);
    const mudancas = [...custos, ...ganhos];
    const efeito = mudancas.length ? `${frase(mudancas.join(', '))}, por ${meses(r.dura)}.` : 'Nada muda.';
    const agora = [r.custo && `paga ${dinheiro(r.custo)} agora`, r.muda && `receita ${porMes(r.muda)}`].filter(Boolean);
    return `<section class="politica"><h3>${RESPOSTAS[r.nome]}</h3><p>${efeito}</p>
      ${agora.length ? `<p>Com a cidade de agora: ${agora.join(', ')}.</p>` : ''}
      ${r.erro ? `<p class="negativo">${frase(r.erro)}.</p>` : ''}
      <button class="principal" data-acao="responder" data-resposta="${r.nome}"${r.erro ? ' disabled' : ''}>${RESPOSTAS[r.nome]}</button></section>`;
  });
  return [
    EVENTOS[aberto.evento],
    `<p>${CAUSA[aberto.evento]}</p>${cartoes.join('')}
    <p>Sem resposta em ${meses(aberto.meses)}, vale “${RESPOSTAS[semResposta]}”.</p>`,
  ];
}
