// Registro declarativo dos 6 pilares, sub-abas, camadas e atalhos da HUD.

export const PILARES = [
  {
    id: 'vias',
    rotulo: 'Vias',
    atalho: '1',
    grupo: 'ruas',
    subAbas: [
      { id: 'ruas', rotulo: 'Ruas', ferramentas: ['Rua', 'Avenida', 'Rodovia', 'Calcadao'] },
      { id: 'cruzamentos', rotulo: 'Cruzamentos', ferramentas: ['Rotatoria', 'Semaforo'] },
    ],
  },
  {
    id: 'zonas',
    rotulo: 'Zonas',
    atalho: '2',
    grupo: 'zonas',
    subAbas: [
      { id: 'residencial', rotulo: 'Moradia', ferramentas: ['Casa', 'Predio'] },
      { id: 'trabalho', rotulo: 'Trabalho', ferramentas: ['Comercio', 'Industria'] },
    ],
  },
  {
    id: 'infra',
    rotulo: 'Infra',
    atalho: '3',
    grupo: 'infra',
    subAbas: [
      { id: 'energia', rotulo: 'Energia', ferramentas: ['Usina', 'RedeEletrica'] },
      { id: 'agua', rotulo: 'Água', ferramentas: ['Bomba', 'Adutora', 'Esgoto'] },
    ],
  },
  {
    id: 'servicos',
    rotulo: 'Serviços',
    atalho: '4',
    grupo: 'servicos',
    subAbas: [
      { id: 'essenciais', rotulo: 'Essenciais', ferramentas: ['Escola', 'Hospital', 'Seguranca'] },
      { id: 'lazer', rotulo: 'Lazer', ferramentas: ['Parque', 'Praca'] },
    ],
  },
  {
    id: 'transporte',
    rotulo: 'Transporte',
    atalho: '5',
    grupo: 'transporte',
    subAbas: [
      { id: 'onibus', rotulo: 'Ônibus', ferramentas: ['PontoOnibus', 'GaragemOnibus'] },
      { id: 'trilhos', rotulo: 'Trilhos', ferramentas: ['Trilho', 'Estacao'] },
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
