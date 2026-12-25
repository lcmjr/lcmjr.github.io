// Guarda a cidade fora da página e responde na ordem em que os pedidos chegam.
import { ponteDe } from './ponte.js?v=feb5153';

// Depois destes a cidade mudou: o texto do salvo vai junto, para a página gravar sem esperar.
const MUDAM = new Set(['nova', 'carregar', 'executar', 'dia']);
let ponte;

function atender({ pedido }) {
  const inicio = performance.now();
  let resposta;
  if (pedido) {
    const r = ponte.pedir(pedido);
    const salvo = MUDAM.has(pedido.op) && !r.erro ? ponte.pedir({ op: 'salvar' }).texto : undefined;
    resposta = { r, salvo };
  } else {
    // Tudo o que todo desenho de tela precisa, numa ida só.
    const estado = ponte.pedir({ op: 'estado' });
    resposta = {
      estado,
      grade: ponte.grade(),
      trajetos: ponte.pedir({ op: 'trajetos' }),
      fluxo: ponte.fluxo(),
    };
  }
  resposta.ms = performance.now() - inicio;
  return resposta;
}

onmessage = ({ data }) => {
  // Instanciar aqui pode ser síncrono, e assim nenhum pedido chega antes da cidade existir.
  if (data.modulo) return void (ponte = ponteDe(new WebAssembly.Instance(data.modulo)));
  try {
    postMessage({ id: data.id, resposta: atender(data) });
  } catch (erro) {
    postMessage({ id: data.id, erro: String(erro?.stack ?? erro) });
  }
};
