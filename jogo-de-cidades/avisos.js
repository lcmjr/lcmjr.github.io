// O aviso do topo do mapa: um por vez, do mais urgente ao menos.
import { TIPOS } from './mapa.js?v=7ff3ece';
import { NOMES, CURTOS, meses, moradores } from './textos.js?v=7ff3ece';

export const META = 500;

// Por causa de perda, na ordem de `chamados`: longe, sem veículo, sem leito.
const SOCORRO = {
  Saude: ['Doentes longe demais do hospital', 'Faltam ambulâncias', 'Hospital sem leitos'],
  Policia: ['Ocorrências longe demais da delegacia', 'Faltam viaturas'],
  Bombeiros: ['Incêndios longe demais dos bombeiros', 'Faltam caminhões de bombeiros'],
};

/** [texto, ação ao tocar] do aviso mais importante, ou nada. */
export function avisoAtual({ e, grade, velocidade, falhaAoSalvar, semAlcance }, acoes) {
  const financas = acoes.financas;
  const usar = (f) => () => acoes.usar(f);
  if (falhaAoSalvar) return ['Não foi possível salvar neste aparelho. Exporte a cidade em Finanças.', financas];
  if (e.caixa < 0) {
    return [`Caixa negativo: falência em ${meses(e.meses_falencia - e.meses_negativos)}`, financas];
  }
  const predio = (tipo) => e.predios.some((p) => p.tipo === tipo);
  if (!grade.some((v, i) => i % 3 === 0 && ['Rua', 'Ponte'].includes(TIPOS[v]))) return ['Abra uma rua', usar('rua')];
  if (!e.lotes_moradia) return ['Marque moradias ao lado da rua', usar('Moradia')];
  if (!predio('Energia')) return ['Construa energia', usar('Energia')];
  if (!predio('Agua')) return ['Construa água', usar('Agua')];
  if (!e.populacao && !velocidade) return ['Solte o tempo', acoes.soltar];
  const semRaio = e.servicos.filter((s) => s.ativo && !s.raio && !s.socorro);
  const locais = e.servicos.filter((s) => s.ativo && (s.raio || s.socorro));
  const nome = { Energia: 'energia', Agua: 'água', Lixo: 'coleta de lixo' };
  const falta = semRaio.find((s) => e.consumo > s.capacidade);
  const indoEmbora = e.atracao < 0 && e.populacao > 0;
  if (falta) {
    const efeito = indoEmbora ? ': moradores indo embora' : ': a demanda está caindo';
    return [`Falta ${nome[falta.tipo]}${falta.tipo === 'Lixo' ? '' : efeito}`, usar(falta.tipo)];
  }
  const ausente = locais.find((s) => !s.capacidade);
  if (ausente) return [`Falta ${NOMES[ausente.tipo].toLowerCase()}`, usar(ausente.tipo)];
  if (e.adaptacao && semAlcance()) {
    return ['Novo: o socorro anda pelas ruas. Veja quem ficou sem caminho', () => acoes.mapa('Saude')];
  }
  for (const s of locais) {
    if (s.socorro) {
      const [, ...perdas] = s.chamados;
      const causa = perdas.indexOf(Math.max(...perdas));
      if (s.cobertura >= 800 || !perdas[causa]) continue;
      // Longe pede um prédio em outro lugar; o resto, olhar os que já existem.
      const abrir = causa === 0 ? usar(s.tipo) : () => acoes.sede(e.predios.find((p) => p.tipo === s.tipo));
      return [SOCORRO[s.tipo][causa], abrir];
    }
    if (s.atendidos * 10 < e.populacao * 8) {
      const parte = Math.floor((s.atendidos * 100) / e.populacao);
      return [`${CURTOS[s.tipo]} atende só ${parte}% dos moradores`, usar(s.tipo)];
    }
  }
  const { media, neutra, total } = e.satisfacao;
  if (indoEmbora && media >= neutra && total < neutra) {
    return ['Moradores indo embora: imposto da moradia alto', financas];
  }
  if (indoEmbora) {
    const ir = e.empregados < e.trabalhadores ? acoes.zonas : acoes.predios;
    return ['Moradores indo embora: melhore serviços e empregos', ir];
  }
  const cheio = semRaio.find((s) => e.consumo * 10 > s.capacidade * 9);
  if (cheio) return [`Uso de ${nome[cheio.tipo]} acima de 90%`, usar(cheio.tipo)];
  if (e.populacao >= e.emprego_desbloqueio && e.empregados < e.trabalhadores) {
    const [, comercio, industria] = e.impostos.aliquotas;
    const [, faltaComercio, faltaIndustria] = e.demanda;
    // Sobra lote: marcar mais zona não abre vaga, baixar o imposto abre.
    if (Math.max(comercio, industria) > e.impostos.referencia && faltaComercio <= 0 && faltaIndustria <= 0) {
      return ['Faltam empregos: imposto das empresas alto', financas];
    }
    return ['Faltam empregos: marque comércio e indústria', acoes.zonas];
  }
  if (e.populacao < META) return [`Meta: ${META} moradores`, financas];
  const { nivel, moradores: exigidos } = e.prefeitura;
  if (exigidos === null) return null;
  const sede = e.predios.find((p) => p.tipo === 'Prefeitura');
  if (sede.obra) return null;
  const abrirSede = () => acoes.sede(sede);
  if (e.populacao >= exigidos) return [`A prefeitura já pode ir ao nível ${nivel + 1}`, abrirSede];
  return [`Meta: ${moradores(exigidos)} para melhorar a prefeitura`, abrirSede];
}
