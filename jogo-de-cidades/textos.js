// Nomes e formatação em português.
export const NOMES = {
  rua: 'Rua',
  Bairro1: '1',
  Bairro2: '2',
  Bairro3: '3',
  Bairro4: '4',
  Bairro5: '5',
  Bairro6: '6',
  Bairro7: '7',
  Bairro8: '8',
  BairroApagar: 'Apagar',
  Avenida: 'Avenida',
  MaoUnica: 'Mão única',
  Rotatoria: 'Rotatória',
  Moradia: 'Moradia',
  MoradiaAlta: 'Moradia alta',
  Comercio: 'Comércio',
  ComercioAlta: 'Comércio alto',
  ComercioEscritorio: 'Escritório',
  ComercioHotel: 'Hotel',
  IndustriaFazenda: 'Fazenda',
  IndustriaAlimentos: 'Alimentos',
  IndustriaMadeireira: 'Madeireira',
  IndustriaMoveis: 'Móveis',
  Industria: 'Indústria',
  Demolir: 'Demolir',
  Energia: 'Usina a gás',
  Carvao: 'Usina a carvão',
  Eolica: 'Usina eólica',
  Subestacao: 'Subestação',
  Linha: 'Linha de luz',
  Agua: 'Poço de água',
  Captacao: 'Captação no rio',
  Reservatorio: 'Reservatório',
  Despejo: 'Saída de despejo',
  Tratamento: 'Saída com tratamento',
  Cemiterio: 'Cemitério',
  Crematorio: 'Crematório',
  Parque: 'Parque',
  Garagem: 'Garagem',
  Manutencao: 'Base de manutenção',
  Aterro: 'Aterro',
  Incinerador: 'Incinerador',
  Adutora: 'Adutora',
  Prefeitura: 'Prefeitura',
  Lixo: 'Coleta de lixo',
  Saude: 'Posto de saúde',
  Educacao: 'Escola',
  Policia: 'Delegacia',
  Bombeiros: 'Bombeiros',
  Porto: 'Porto de cargas',
  Estadio: 'Estádio',
  Universidade: 'Cidade universitária',
  Exposicao: 'Exposição internacional',
  Hidreletrica: 'Hidrelétrica',
  ParqueCentral: 'Parque central',
};
// Nomes curtos, para botões e avisos.
export const CURTOS = {
  Energia: 'Energia',
  Agua: 'Água',
  Lixo: 'Lixo',
  Saude: 'Saúde',
  Educacao: 'Escola',
  Policia: 'Polícia',
  Bombeiros: 'Bombeiros',
};
// Só a energia e a educação se ramificam: nome do ramo e o que ele faz.
const EFICIENCIA = ['Eficiência', 'Custa menos para manter.'];
export const RAMOS = {
  Energia: { Eficiencia: EFICIENCIA, Funcao: ['Venda de energia', 'Vende a energia que sobra.'] },
  Educacao: { Eficiencia: EFICIENCIA, Funcao: ['Faculdade', 'Forma quem tem nível superior: sem eles, comércio e indústria não chegam ao nível 3.'] },
};
// "O socorro ... não chega a tempo".
export const DO_SOCORRO = { Saude: 'da saúde', Policia: 'da polícia', Bombeiros: 'dos bombeiros' };
// Como se chama o veículo de cada serviço de socorro.
export const VEICULOS = {
  Saude: ['ambulância', 'ambulâncias'],
  Policia: ['viatura', 'viaturas'],
  Bombeiros: ['caminhão', 'caminhões'],
};
/** Os três jeitos de fazer água; `Agua` é o poço. */
export const AGUAS = ['Agua', 'Captacao', 'Reservatorio'];
/** As duas saídas de esgoto: ambas são de água, mas não produzem água. */
export const SAIDAS = ['Despejo', 'Tratamento'];
export const daSaida = (p) => SAIDAS.includes(p.modelo);
/** Os três prédios de saúde; `Saude` é o posto. */
export const SAUDES = ['Saude', 'Cemiterio', 'Crematorio', 'Parque', 'Garagem'];
/** Cemitério e crematório são prédios de saúde que não atendem chamado. */
export const funerario = (p) => p.modelo === 'Cemiterio' || p.modelo === 'Crematorio';
/** Cemitério e parque: não atendem chamado nem doente, nem têm ambulância. */
export const semAtendimento = (p) => funerario(p) || p.modelo === 'Parque' || p.modelo === 'Garagem' || p.modelo === 'Manutencao';
/** Causas do valor do terreno, como o painel do lote as chama. */
export const CAUSAS_DO_VALOR = { parque: 'Parque perto', rio: 'Rio perto', prefeitura: 'Prefeitura perto', loja: 'Loja perto', escola: 'Escola perto', central: 'Parque central perto', fumaca: 'Fumaça' };
export const VERBAS = ['Econômica', 'Normal', 'Reforçada'];
export const POLITICAS = {
  Poupanca: 'Poupança em casa',
  Prevencao: 'Prevenção de incêndio',
  Ronda: 'Ronda da noite',
  Aluguel: 'Aluguel protegido',
  Bolsa: 'Bolsa de estudo',
  Filtro: 'Filtro nas fábricas',
};
export const EVENTOS = {
  Surto: 'Surto de doença',
  Festival: 'Festival na cidade',
  Greve: 'Greve no serviço',
  Fabrica: 'Fábrica ameaça fechar',
  Empresa: 'Empresa quer se instalar',
  Familias: 'Famílias da cidade vizinha',
};
export const RESPOSTAS = {
  Campanha: 'Fazer campanha',
  FecharLojas: 'Fechar as lojas',
  Esperar: 'Esperar',
  Receber: 'Receber o festival',
  Recusar: 'Recusar',
  DarAumento: 'Dar aumento',
  VoltarVerba: 'Voltar à verba normal',
  Resistir: 'Resistir',
  Ajudar: 'Ajudar',
  Deixar: 'Deixar',
  BaixarImposto: 'Baixar o imposto',
  PagarInstalacao: 'Pagar a instalação',
  RecusarEmpresa: 'Recusar',
  RecusarFamilias: 'Recusar',
  Acolher: 'Acolher',
  AcolherMetade: 'Acolher metade',
};
export const OBRAS = ['ParqueCentral', 'Porto', 'Estadio', 'Universidade', 'Exposicao', 'Hidreletrica'];
/** As três usinas: a de gás é o serviço de energia. */
export const ENERGIAS = ['Energia', 'Carvao', 'Eolica'];
export const BAIRROS = ['Bairro1', 'Bairro2', 'Bairro3', 'Bairro4', 'Bairro5', 'Bairro6', 'Bairro7', 'Bairro8', 'BairroApagar'];
/** A luz que chega por linha: a subestação e a linha que a liga à usina. */
export const LUZ = ['Subestacao', 'Linha'];
/** Os três jeitos de cuidar do lixo: a triagem é o serviço de lixo. */
export const LIXOS = ['Lixo', 'Aterro', 'Incinerador'];
export const GRUPOS = { obras: OBRAS, ruas: ['rua', 'Avenida', 'MaoUnica', 'Rotatoria'], zonas: ['Moradia', 'MoradiaAlta', 'Comercio', 'ComercioAlta', 'ComercioEscritorio', 'ComercioHotel', 'Industria', 'IndustriaFazenda', 'IndustriaAlimentos', 'IndustriaMadeireira', 'IndustriaMoveis'], bairros: BAIRROS, predios: [...Object.keys(CURTOS), ...AGUAS.slice(1), 'Manutencao', 'Adutora', ...SAUDES.slice(1), ...ENERGIAS.slice(1), ...LUZ, ...SAIDAS, ...LIXOS.slice(1)] };

export const inteiro = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
export const decimal = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const dinheiro = (centavos) => `${centavos < 0 ? '-' : ''}$${inteiro.format(Math.abs(centavos) / 100)}`;
export const moradores = (n) => `${inteiro.format(n)} ${n === 1 ? 'morador' : 'moradores'}`;
/** "saem 12 moradores e 4 empregos", ou nada se ninguém sai. */
export function quemSai({ moradores: gente, vagas }) {
  const partes = [];
  if (gente) partes.push(moradores(gente));
  if (vagas) partes.push(`${inteiro.format(vagas)} ${vagas === 1 ? 'emprego' : 'empregos'}`);
  if (!partes.length) return '';
  return `${gente + vagas === 1 ? 'sai' : 'saem'} ${partes.join(' e ')}`;
}
export const meses = (n) => `${n} ${n === 1 ? 'mês' : 'meses'}`;
/** O prazo da política aprovada. */
export const estadoDaPolitica = ({ valendo, sai_em }) => {
  if (!valendo) return 'Começa no mês que vem';
  return sai_em ? `Fica por mais ${meses(sai_em)}` : 'Já pode sair';
};
export const porMes = (centavos) =>
  `${centavos > 0 ? '+' : centavos < 0 ? '−' : ''}${dinheiro(Math.abs(centavos))} por mês`;
export const porCento = (porMil) => `${Math.floor(porMil / 10)}%`;
export const frase = (texto) => texto[0].toUpperCase() + texto.slice(1);
/** A frase do elo mais fraco, no painel e no aviso. */
export function fraseDoElo({ elo, pulso, servicos }) {
  return {
    Desemprego: () => `${porCento(pulso.desemprego)} sem emprego`,
    FaltamLojas: () => `Moradores acham só ${porCento(pulso.compras)} do que querem comprar`,
    LojasImportam: () => `Lojas importam ${porCento(1000 - pulso.abastecimento)} do que vendem e lucram menos`,
    MaoDeObraCara: () => 'Falta gente: o salário subiu e as fábricas exportam menos',
    AluguelAlto: () => 'Moradias lotadas: o aluguel sobe e sobra menos para gastar',
    ImpostoDaMoradia: () => 'Imposto da moradia alto afasta moradores',
    Servico: () =>
      `${CURTOS[elo.tipo]} atende só ${porCento(servicos.find((s) => s.tipo === elo.tipo).cobertura)} ${elo.tipo === 'Educacao' ? 'das vagas pedidas' : 'dos moradores'}`,
  }[elo.problema]();
}
