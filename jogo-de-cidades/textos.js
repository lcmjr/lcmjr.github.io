// Nomes e formatação em português.
export const NOMES = {
  rua: 'Rua',
  Moradia: 'Moradia',
  Comercio: 'Comércio',
  Industria: 'Indústria',
  Demolir: 'Demolir',
  Energia: 'Usina de energia',
  Agua: 'Estação de água',
  Prefeitura: 'Prefeitura',
  Lixo: 'Coleta de lixo',
  Saude: 'Posto de saúde',
  Educacao: 'Escola',
  Policia: 'Delegacia',
  Bombeiros: 'Bombeiros',
};
export const GRUPOS = { zonas: ['Moradia', 'Comercio', 'Industria'], predios: ['Energia', 'Agua'] };

export const inteiro = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
export const dinheiro = (centavos) => `${centavos < 0 ? '-' : ''}$${inteiro.format(Math.abs(centavos) / 100)}`;
export const meses = (n) => `${n} ${n === 1 ? 'mês' : 'meses'}`;
export const frase = (texto) => texto[0].toUpperCase() + texto.slice(1);
