// Registro declarativo dos 6 pilares, sub-abas, camadas e atalhos da HUD.

export const PILARES = [
  {
    id: 'vias',
    rotulo: 'Vias',
    atalho: '1',
    grupo: 'vias',
    subAbas: [
      { id: 'vias', rotulo: 'Ruas', ferramentas: ['rua', 'Avenida', 'MaoUnica', 'Calcadao'] },
      { id: 'vias-cruzamentos', rotulo: 'Cruzamentos', ferramentas: ['Rotatoria', 'Semaforo'] },
    ],
  },
  {
    id: 'zonas',
    rotulo: 'Zonas',
    atalho: '2',
    grupo: 'zonas',
    subAbas: [
      // Estilo Cities: zoneamento (densidade) separado das especializadas;
      // distrito é ferramenta de seleção/pintura de área, não construção.
      { id: 'zonas', rotulo: 'Zoneamento', ferramentas: ['Moradia', 'MoradiaAlta', 'Comercio', 'ComercioAlta', 'Industria'] },
      { id: 'zonas-especializadas', rotulo: 'Especializadas', ferramentas: ['ComercioEscritorio', 'ComercioHotel', 'IndustriaFazenda', 'IndustriaAlimentos', 'IndustriaMadeireira', 'IndustriaMoveis'] },
      { id: 'bairros', rotulo: 'Distritos', ferramentas: ['Bairro1', 'Bairro2', 'Bairro3', 'Bairro4', 'Bairro5', 'Bairro6', 'Bairro7', 'Bairro8', 'BairroApagar'] },
    ],
  },
  {
    id: 'infra',
    rotulo: 'Infra',
    atalho: '3',
    grupo: 'infra',
    subAbas: [
      { id: 'infra', rotulo: 'Energia', ferramentas: ['Energia', 'Carvao', 'Eolica', 'Subestacao'] },
      { id: 'infra-agua', rotulo: 'Água', ferramentas: ['Agua', 'Captacao', 'Reservatorio', 'Manutencao', 'Adutora'] },
      { id: 'infra-esgoto', rotulo: 'Esgoto', ferramentas: ['Despejo', 'Tratamento'] },
      { id: 'infra-lixo', rotulo: 'Lixo', ferramentas: ['Lixo', 'Aterro', 'Incinerador', 'Reciclagem'] },
    ],
  },
  {
    id: 'servicos',
    rotulo: 'Serviços',
    atalho: '4',
    grupo: 'servicos',
    subAbas: [
      // Uma subcategoria por família: novos prédios entram na família sem
      // alongar uma lista única (saúde e educação já têm vários tipos).
      { id: 'servicos-saude', rotulo: 'Saúde', ferramentas: ['PostoSaude', 'Saude', 'Cemiterio', 'Crematorio'] },
      { id: 'servicos-educacao', rotulo: 'Educação', ferramentas: ['Educacao', 'EnsinoMedio', 'Faculdade'] },
      { id: 'servicos-seguranca', rotulo: 'Segurança', ferramentas: ['PostoPolicial', 'Policia', 'PostoBombeiros', 'Bombeiros'] },
      { id: 'servicos-lazer', rotulo: 'Lazer', ferramentas: ['Parque', 'Praca'] },
    ],
  },
  {
    id: 'transporte',
    rotulo: 'Transporte',
    atalho: '5',
    grupo: 'transporte',
    subAbas: [
      { id: 'transporte-onibus', rotulo: 'Ônibus', ferramentas: ['Garagem'] },
      { id: 'transporte-carga', rotulo: 'Carga', ferramentas: ['TerminalDeCarga'] },
      { id: 'transporte-trilhos', rotulo: 'Trilhos', ferramentas: ['Trilho', 'Metro'] },
    ],
  },
  {
    id: 'demolir',
    rotulo: 'Demolir',
    atalho: '6',
    ferramenta: 'Demolir',
    subAbas: [],
  },
];

export const CAMADAS = [
  { id: 'normal', rotulo: 'Normal', categoria: 'geral' },
  { id: 'energia', rotulo: 'Energia', categoria: 'infra' },
  { id: 'agua', rotulo: 'Água', categoria: 'infra' },
  { id: 'transito', rotulo: 'Trânsito', categoria: 'vias' },
  { id: 'poluicao', rotulo: 'Poluição', categoria: 'ambiente' },
  { id: 'valor', rotulo: 'Valor', categoria: 'zonas' },
];

export const ATALHOS = {
  pilares: ['1', '2', '3', '4', '5', '6'],
  demolir: 'b',
  ruas: 'r',
  semHud: 'h',
  desfazer: 'ctrl+z',
  contaGotas: 'alt+clique',
  noite: 'n',
  mudo: 'm',
};
