// Medidor de desempenho mínimo. Só liga com `?medidor` na URL; desligado, `medir` apenas chama a função.
export const ligado = new URLSearchParams(location.search).has('medidor');

// `rust` é o tempo no worker, `dia` vai do pedido até a tela pronta (não trava) e `tela` é o que trava a página.
const NOMES = ['mapa', 'veiculos', 'rust', 'cena', 'tela', 'dia'];
const amostras = {};
const quadros = [];

/** Guarda um tempo medido fora daqui. */
export function anotar(nome, ms) {
  if (ligado) (amostras[nome] ??= []).push(ms);
}

/** Mede o tempo de `fn` sob `nome` e devolve o que `fn` devolver. */
export function medir(nome, fn) {
  if (!ligado) return fn();
  const inicio = performance.now();
  try {
    return fn();
  } finally {
    anotar(nome, performance.now() - inicio);
  }
}

if (ligado) {
  const pre = document.createElement('pre');
  pre.style.cssText =
    'position:fixed;top:0;left:0;z-index:2147483647;pointer-events:none;margin:0;padding:4px 6px;' +
    'background:rgba(0,0,0,.7);color:#fff;font:12px monospace;';
  document.body.append(pre);

  // Intervalo entre quadros de animação.
  let ultimo = 0;
  const quadro = () => {
    const agora = performance.now();
    if (ultimo) quadros.push(agora - ultimo);
    ultimo = agora;
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);

  const linha = (nome, valores) => {
    const media = valores.reduce((soma, v) => soma + v, 0) / (valores.length || 1);
    return `${nome}: ${media.toFixed(2)} / ${Math.max(0, ...valores).toFixed(2)} ms (${valores.length} vezes)`;
  };

  // A cada segundo mostra o último segundo e zera as amostras.
  setInterval(() => {
    const linhas = NOMES.map((nome) => {
      const valores = amostras[nome] ?? [];
      amostras[nome] = [];
      return linha(nome, valores);
    });
    const intervalos = quadros.splice(0);
    linhas.push(linha('quadro', intervalos));
    pre.textContent = linhas.join('\n');
  }, 1000);
}
