// Os carros das ruas: amostra do fluxo do mês, só desenho. Sem fila e sem efeito nas regras.

/** Quadradinhos por segundo, na velocidade 1. */
const PASSO = 1.5;

export function criarCarros(lado) {
  // Cada rua: { volume, celulas }, as células em ordem de uma ponta à outra.
  let ruas = [];
  let pontas = new Map(); // célula da ponta -> ruas que começam ou acabam nela
  let lista = []; // { rua, d, sentido }
  let assinatura = '';
  let antes = 0;

  const chave = ({ celulas }) => `${celulas[0]},${celulas[1]},${celulas.length}`;

  /** Uma rua ao acaso, com chance proporcional ao peso. */
  function sortear(entre, peso) {
    let resto = Math.random() * entre.reduce((soma, r) => soma + peso(r), 0);
    return entre.find((r) => (resto -= peso(r)) < 0) ?? entre.at(-1);
  }

  function novo() {
    const rua = sortear(ruas, (r) => r.volume * (r.celulas.length - 1));
    return { rua, d: Math.random() * (rua.celulas.length - 1), sentido: Math.random() < 0.5 ? 1 : -1 };
  }

  /** Anda `quanto`; na ponta, segue por outra rua pelo volume, ou volta se a rua acaba ali. */
  function andar(carro, quanto) {
    carro.d += quanto * carro.sentido;
    const fim = carro.rua.celulas.length - 1;
    if (carro.d >= 0 && carro.d <= fim) return;
    const sobra = Math.min(1, carro.d < 0 ? -carro.d : carro.d - fim);
    const no = carro.rua.celulas[carro.sentido > 0 ? fim : 0];
    const saidas = pontas.get(no).filter((r) => r !== carro.rua);
    if (saidas.length) carro.rua = sortear(saidas, (r) => r.volume);
    carro.sentido = saidas.length ? (carro.rua.celulas[0] === no ? 1 : -1) : -carro.sentido;
    carro.d = carro.sentido > 0 ? sobra : carro.rua.celulas.length - 1 - sobra;
  }

  return {
    quantos: () => lista.length,

    /** `novas`: [[volume, células], ...] do núcleo. Quem está em rua que continua não pula. */
    definir(novas, quantos) {
      const nova = `${quantos} ${JSON.stringify(novas)}`;
      if (nova === assinatura) return;
      assinatura = nova;
      ruas = novas.map(([volume, celulas]) => ({ volume, celulas }));
      pontas = new Map();
      for (const rua of ruas) {
        for (const ponta of new Set([rua.celulas[0], rua.celulas.at(-1)])) {
          pontas.set(ponta, [...(pontas.get(ponta) ?? []), rua]);
        }
      }
      const porChave = new Map(ruas.map((r) => [chave(r), r]));
      lista = Array.from({ length: ruas.length ? quantos : 0 }, (_, n) => {
        const rua = lista[n] && porChave.get(chave(lista[n].rua));
        return rua ? { ...lista[n], rua } : novo();
      });
    },

    /** Anda o tempo passado e desenha quem está à vista; devolve a posição "x,y" de cada um. */
    desenhar(ctx, { agora, velocidade, ox, oy, z, w, h }) {
      // Depois de uma pausa longa ou da aba escondida, ninguém atravessa a cidade de uma vez.
      const quanto = (Math.min(100, agora - antes) / 1000) * PASSO * velocidade;
      antes = agora;
      const tamanho = Math.max(2.5, z * 0.24);
      const vistos = [];
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 1;
      for (const carro of lista) {
        if (quanto) andar(carro, quanto);
        const { celulas } = carro.rua;
        const i = Math.min(celulas.length - 2, Math.floor(carro.d));
        const [a, b] = [celulas[i], celulas[i + 1]];
        const [dx, dy] = [(b % lado) - (a % lado), Math.floor(b / lado) - Math.floor(a / lado)];
        const resto = carro.d - i;
        // Cada sentido na sua mão, à direita.
        const x = (a % lado) + 0.5 + dx * resto - dy * 0.2 * carro.sentido;
        const y = Math.floor(a / lado) + 0.5 + dy * resto + dx * 0.2 * carro.sentido;
        const [px, py] = [ox + x * z, oy + y * z];
        if (px < -z || px > w + z || py < -z || py > h + z) continue;
        ctx.fillRect(px - tamanho / 2, py - tamanho / 2, tamanho, tamanho);
        ctx.strokeRect(px - tamanho / 2, py - tamanho / 2, tamanho, tamanho);
        vistos.push(`${x.toFixed(2)},${y.toFixed(2)}`);
      }
      return vistos;
    },
  };
}
