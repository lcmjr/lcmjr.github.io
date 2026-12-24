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
export const GRUPOS = { zonas: ['Moradia', 'Comercio', 'Industria'], predios: Object.keys(CURTOS) };

export const inteiro = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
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
export const frase = (texto) => texto[0].toUpperCase() + texto.slice(1);
