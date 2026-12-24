// O aviso do topo do mapa: um por vez, do mais urgente ao menos.
import { CAMPOS, TIPOS } from './mapa.js?v=a363bfa';
import { NOMES, CURTOS, meses, moradores, fraseDoElo } from './textos.js?v=a363bfa';

export const META = 500;

// Por causa de perda, na ordem de `chamados`: longe, sem veículo, sem leito.
const SOCORRO = {
  Saude: ['Doentes longe demais do hospital', 'Faltam ambulâncias', 'Hospital sem leitos'],
  Policia: ['Ocorrências longe demais da delegacia', 'Faltam viaturas'],
  Bombeiros: ['Incêndios longe demais dos bombeiros', 'Faltam caminhões de bombeiros'],
};

/** [texto, ação ao tocar, se pode tomar a linha inteira] do aviso mais importante, ou nada. */
export function avisoAtual({ e, grade, velocidade, falhaAoSalvar, semAlcance }, acoes) {
  const financas = acoes.financas;
  const usar = (f) => () => acoes.usar(f);
  if (falhaAoSalvar) return ['Não foi possível salvar neste aparelho. Exporte a cidade em Finanças.', financas];
  if (e.caixa < 0) {
    return [`Caixa negativo: falência em ${meses(e.meses_falencia - e.meses_negativos)}`, financas];
  }
  const predio = (tipo) => e.predios.some((p) => p.tipo === tipo);
  if (!grade.some((v, i) => i % CAMPOS === 0 && ['Rua', 'Ponte'].includes(TIPOS[v]))) return ['Abra uma rua', usar('rua')];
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
  const onda = e.mercado?.onda;
  if (onda?.comeca_em) {
    const [muda, faca] = onda.procura > 1000 ? ['sobe', 'prepare indústria'] : ['cai', 'guarde caixa'];
    return [`Procura de fora ${muda} em ${meses(onda.comeca_em)}: ${faca}`, acoes.porque, true];
  }
  if (onda?.procura > 1000 && e.demanda[2] > 0) {
    return ['Procura de fora em alta: marque mais indústria', usar('Industria'), true];
  }
  const { descendo, servico } = e.niveis;
  if (descendo) {
    const quem = descendo === 1 ? '1 lote vai' : `${descendo} lotes vão`;
    const falta = servico && `${servico === 'Bombeiros' ? 'faltam' : 'falta'} ${CURTOS[servico].toLowerCase()}`;
    return [`${quem} perder nível: ${falta ?? 'veja a satisfação'}`, servico ? usar(servico) : acoes.porque, true];
  }
  const elo = e.elo && [fraseDoElo(e), acoes.porque, true];
  if (indoEmbora) return elo || ['Moradores indo embora: veja por quê', acoes.porque];
  const cheio = semRaio.find((s) => e.consumo * 10 > s.capacidade * 9);
  if (cheio) return [`Uso de ${nome[cheio.tipo]} acima de 90%`, usar(cheio.tipo)];
  if (elo) return elo;
  if (e.alta.liberada && e.demanda_moradia[1] > 0) {
    return ['Faltam apartamentos: parte de quem quer um não vem', usar('MoradiaAlta'), true];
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
