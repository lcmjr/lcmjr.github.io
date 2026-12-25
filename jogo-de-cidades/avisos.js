// O aviso do topo do mapa: um por vez, do mais urgente ao menos.
import { CAMPOS, TIPOS } from './mapa.js?v=6e0c5b3';
import { EVENTOS, NOMES, CURTOS, inteiro, dinheiro, meses, porCento, fraseDoElo, semAtendimento, daSaida } from './textos.js?v=6e0c5b3';
import { fraseDaMeta } from './metas.js?v=6e0c5b3';
import { obraParada, obraDe } from './obras.js?v=6e0c5b3';

// Por causa de perda, na ordem de `chamados`: longe, sem veículo, sem leito.
const SOCORRO = {
  Saude: ['Doentes longe demais do hospital', 'Faltam ambulâncias', 'Hospital sem leitos'],
  Policia: ['Ocorrências longe demais da delegacia', 'Faltam viaturas'],
  Bombeiros: ['Incêndios longe demais dos bombeiros', 'Faltam caminhões de bombeiros'],
};

// Os oito rumos, a partir do leste e no sentido do relógio.
const RUMOS = ['a leste', 'a sudeste', 'ao sul', 'a sudoeste', 'a oeste', 'a noroeste', 'ao norte', 'a nordeste'];

/** Onde a célula fica, vista do centro da prefeitura (coluna 49, linha 50). */
function rumo({ linha, coluna }) {
  const [x, y] = [coluna + 0.5 - 49, linha + 0.5 - 50];
  if (Math.hypot(x, y) <= 3) return 'junto da prefeitura';
  return `${RUMOS[(Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8]} da prefeitura`;
}

// O que a cidade "pede" quando o serviço chega.
const PEDE = (tipo) => (tipo === 'Lixo' ? 'coleta de lixo' : CURTOS[tipo].toLowerCase());

/** Um aviso de cada vez: sem caminho, cano cheio ou a regra que vem aí. */
// O mês em que o aviso do bloco que mais vaza já saiu: um por mês.
let mesDoAvisoDeIdade = null;

/** Um bloco de canos que passa de 5% de vazamento: renovar o bloco, uma vez por mês. */
function avisoDaIdade(e, acoes) {
  const pior = e.rede.pior_bloco;
  if (!pior || pior.vazamento <= 50 || mesDoAvisoDeIdade === e.mes) return null;
  mesDoAvisoDeIdade = e.mes;
  return [`Canos com ${pior.idade} anos vazam ${porCento(pior.vazamento)}: renovar o bloco, ${dinheiro(pior.custo * 100)}`, () => acoes.renovar(pior.bloco), true];
}

function avisoDosCanos(e, acoes) {
  const { meses: faltam, trechos, custo, secos, sem_ligacao: sem } = e.rede;
  const lotes = (n) => (n === 1 ? '1 lote' : `${n} lotes`);
  const agua = () => acoes.usar('Agua');
  if (sem.length) {
    const quando = e.rede.ligacao_meses ? `Em ${meses(e.rede.ligacao_meses)}, ` : '';
    return [`${quando}${lotes(sem.length)} sem ligação de água: ligue a rua ou faça um poço ali`, agua, true];
  }
  if (faltam === null) return null;
  const obra = trechos.length === 1 ? '1 trecho por adutora' : `${trechos.length} trechos por adutora`;
  if (faltam === 0 && secos.length) {
    return trechos.length
      ? [`${lotes(secos.length)} sem água: trocar ${obra}, ${dinheiro(custo)}`, acoes.canos, true]
      : [`${lotes(secos.length)} sem água: faça outra fonte por perto`, agua, true];
  }
  if (faltam > 0 && trechos.length) {
    return [`Em ${meses(faltam)} os canos ganham limite: trocar ${obra}`, acoes.canos, true];
  }
  return null;
}

/** A luz: antes de valer, os dias que faltam; depois, os lotes sem ela e a obra que os leva. */
function avisoDaLuz(e, acoes) {
  const { vale, em, sem, obra } = e.luz;
  const lotes = (n) => (n === 1 ? '1 lote' : `${n} lotes`);
  if (!vale) {
    if (em === null) return null;
    const dias = `${em} ${em === 1 ? 'dia' : 'dias'}`;
    return [`Em ${dias} a luz só chega por linha: faça uma subestação`, () => acoes.usar('Subestacao'), true];
  }
  if (!sem.length) return null;
  if (obra) return [`${lotes(sem.length)} sem luz: subestação e linha por ${dinheiro(obra.preco)}`, acoes.luz, true];
  return [`${lotes(sem.length)} sem luz: faça outra usina perto deles`, () => acoes.usar('Energia'), true];
}

/** [texto, ação ao tocar, se pode tomar a linha inteira] do aviso mais importante, ou nada. */
export function avisoAtual({ e, grade, velocidade, falhaAoSalvar, semAlcance, cumprida, migrada }, acoes) {
  const financas = acoes.financas;
  const usar = (f) => () => acoes.usar(f);
  if (falhaAoSalvar) return ['Não foi possível salvar neste aparelho. Exporte a cidade em Finanças.', financas];
  if (e.caixa < 0) {
    return [`Caixa negativo: falência em ${meses(e.meses_falencia - e.meses_negativos)}`, financas];
  }
  if (cumprida) return [cumprida, acoes.metas, true];
  if (migrada) return [migrada, acoes.financas, true];
  const { aberto, risco } = e.eventos;
  if (aberto) return [`${EVENTOS[aberto.evento]}: responda em ${meses(aberto.meses)}`, acoes.evento, true];
  const predio = (tipo) => e.predios.some((p) => p.tipo === tipo && !semAtendimento(p) && !daSaida(p));
  // Recém-chegado e sem prédio: ainda há prazo antes de pesar por inteiro.
  const novo = (s) => s.peso < 1000 && !predio(s.tipo);
  const pede = (s) => [`A cidade agora pede ${PEDE(s.tipo)}: construa em até ${meses(s.cheio_em)}`, usar(s.tipo), true];
  if (!grade.some((v, i) => i % CAMPOS === 0 && ['Rua', 'Ponte'].includes(TIPOS[v]))) return ['Abra uma rua', usar('rua')];
  if (!e.lotes_moradia) return ['Marque moradias ao lado da rua', usar('Moradia')];
  if (!predio('Energia')) return ['Construa energia', usar('Energia')];
  if (!predio('Agua')) return ['Construa água', usar('Agua')];
  if (!e.populacao && !velocidade) return ['Solte o tempo', acoes.soltar];
  const semRaio = e.servicos.filter((s) => s.ativo && !s.raio && !s.socorro);
  const locais = e.servicos.filter((s) => s.ativo && (s.raio || s.socorro));
  const nome = { Energia: 'energia', Agua: 'água', Lixo: 'coleta de lixo' };
  // Pelos atendidos: a água do reservatório conta. Com usina sobrando e lote longe, o aviso é o da luz.
  const soLonge = e.luz.vale && e.luz.obra;
  const falta = semRaio.find((s) => s.atendidos < e.consumo && !(soLonge && s.tipo === 'Energia'));
  const indoEmbora = e.atracao < 0 && e.populacao > 0;
  if (falta) {
    if (novo(falta)) return pede(falta);
    const efeito = indoEmbora ? ': moradores indo embora' : ': a demanda está caindo';
    return [`Falta ${nome[falta.tipo]}${falta.tipo === 'Lixo' ? '' : efeito}`, usar(falta.tipo)];
  }
  const ausentes = locais.filter((s) => !s.capacidade);
  const ausente = ausentes.find((s) => !novo(s)) ?? ausentes[0];
  if (ausente) return novo(ausente) ? pede(ausente) : [`Falta ${NOMES[ausente.tipo].toLowerCase()}`, usar(ausente.tipo)];
  if (e.adaptacao && semAlcance()) {
    return ['Novo: o socorro anda pelas ruas. Veja quem ficou sem caminho', () => acoes.mapa('Saude')];
  }
  for (const s of locais) {
    if (s.socorro) {
      const [, ...perdas] = s.chamados;
      const causa = perdas.indexOf(Math.max(...perdas));
      if (s.cobertura >= 800 || !perdas[causa]) continue;
      // Longe pede um prédio em outro lugar; o resto, olhar os que já existem.
      const abrir = causa === 0 ? usar(s.tipo) : () => acoes.sede(e.predios.find((p) => p.tipo === s.tipo && !semAtendimento(p)));
      return [SOCORRO[s.tipo][causa], abrir];
    }
    // Na escola, o que conta são as vagas pedidas, que dependem das idades.
    const publico = s.tipo === 'Educacao' ? s.publico : e.populacao;
    if (s.atendidos * 10 < publico * 8) {
      const parte = Math.floor((s.atendidos * 100) / publico);
      const de = s.tipo === 'Educacao' ? 'das vagas pedidas' : 'dos moradores';
      return [`${CURTOS[s.tipo]} atende só ${parte}% ${de}`, usar(s.tipo)];
    }
  }
  if (e.funeral.sem_destino) {
    // A causa vem do núcleo; sem ela, o texto de antes.
    const porCausa = {
      vaga: 'falta vaga: faça cemitério',
      rabecao: 'falta rabecão: construa outro cemitério',
      longe: 'longe demais: construa mais perto',
    };
    const texto = porCausa[e.funeral.causa] ?? 'faça cemitério';
    return [`${inteiro.format(e.funeral.sem_destino)} mortos sem destino: ${texto}`, usar('Cemiterio'), true];
  }
  // Aterro com doze meses ou menos de vida: hora de pensar em outro destino para o lixo.
  const enchendo = e.predios.filter((p) => p.aterro && p.aterro.meses !== null && p.aterro.meses <= 12);
  if (enchendo.length) {
    const menor = Math.min(...enchendo.map((p) => p.aterro.meses));
    return [`Aterro enche em ${meses(menor)}: prepare outro destino para o lixo`, usar('Incinerador'), true];
  }
  const canos = avisoDosCanos(e, acoes);
  if (canos) return canos;
  // Anunciada a regra, a saída de esgoto tem de estar pronta antes de ela valer.
  if (e.esgoto.meses !== null && !e.predios.some(daSaida)) {
    return e.esgoto.vale
      ? ['Falta saída de esgoto: a regra já vale', usar('Despejo'), true]
      : [`Falta saída de esgoto: a regra vale em ${meses(e.esgoto.meses)}`, usar('Despejo'), true];
  }
  const idade = avisoDaIdade(e, acoes);
  if (idade) return idade;
  const luz = avisoDaLuz(e, acoes);
  if (luz) return luz;
  // Um mês antes da crise, para quem quiser resolver a causa.
  if (risco === 'Surto') return ['Faltam leitos: risco de surto', usar('Saude'), true];
  if (risco === 'Greve') return ['Verba econômica há muito tempo: risco de greve', acoes.financas, true];
  if (risco === 'Fabrica') return ['Mercado em baixa: fábrica pode fechar', acoes.financas, true];
  if (e.rio.falta) {
    const { estacao, meses: faltam } = e.rio.falta;
    const quando = estacao === 'Estiagem' ? 'Estiagem forte' : 'Seca';
    return [`${quando} em ${meses(faltam)}: vai faltar água. Faça poço ou reservatório`, usar('Agua'), true];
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
  const breve = !indoEmbora && e.servicos.find((s) => s.em_breve);
  if (breve) {
    const texto = `Aos ${inteiro.format(breve.desbloqueio)} moradores a cidade vai pedir ${PEDE(breve.tipo)}: guarde ${dinheiro(breve.custo)}`;
    return [texto, financas, true];
  }
  const elo = e.elo && [fraseDoElo(e), acoes.porque, true];
  if (indoEmbora) return elo || ['Moradores indo embora: veja por quê', acoes.porque];
  // Acima da capacidade sem faltar é o reservatório cobrindo: não é "quase cheio".
  const cheio = semRaio.find((s) => e.consumo <= s.capacidade && e.consumo * 10 > s.capacidade * 9);
  if (cheio) return [`Uso de ${nome[cheio.tipo]} acima de 90%`, usar(cheio.tipo)];
  if (elo) return elo;
  const lento = e.transito.aviso;
  if (lento) {
    const texto = `O cruzamento ${rumo(lento)} atrasa ${inteiro.format(lento.viagens)} viagens`;
    return [texto, () => acoes.cruzamento(lento), true];
  }
  if (e.transito.tira_da_renda >= 50) {
    return [`Viagens longas tiram ${porCento(e.transito.tira_da_renda)} da renda`, () => acoes.mapa('Transito'), true];
  }
  if (e.transito.chegada < 1000) {
    return ['Saída da cidade lotada: chega menos gente', () => acoes.mapa('Transito'), true];
  }
  if (e.transito.frete >= 40) {
    return [`Frete até a saída tira ${porCento(e.transito.frete)} das fábricas`, () => acoes.mapa('Transito'), true];
  }
  if (e.alta.liberada && e.demanda_moradia[1] > 0) {
    return ['Faltam apartamentos: parte de quem quer um não vem', usar('MoradiaAlta'), true];
  }
  const { nivel, moradores: exigidos } = e.prefeitura;
  const sede = e.predios.find((p) => p.tipo === 'Prefeitura');
  if (exigidos !== null && !sede.obra && e.populacao >= exigidos) {
    return [`A prefeitura já pode ir ao nível ${nivel + 1}`, () => acoes.sede(sede)];
  }
  // Depois dos problemas da cidade: dinheiro sobrando é o menos urgente.
  const parado = e.caixa_parado;
  // Um mês antes de começar a cobrar.
  if (parado.cobra && parado.meses >= (parado.limite - 1) * 1000) {
    return ['Caixa parado: escolha uma obra ou baixe os impostos', acoes.obras, true];
  }
  const obra = obraParada(e);
  if (obra && e.caixa >= obraDe(e, obra.obra).fase) {
    return [`${NOMES[obra.obra]}: pague a fase ${obra.fases + 1} por ${dinheiro(obraDe(e, obra.obra).fase)}`, acoes.obras, true];
  }
  const { atual } = e.metas;
  return atual && [`Meta: ${fraseDaMeta(atual.alvo, atual.meses)}`, acoes.metas, true];
}
