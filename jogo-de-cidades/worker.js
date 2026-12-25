// Guarda a cidade fora da página e responde na ordem em que os pedidos chegam: cada ação vira uma resposta do Rust.
import { ponteDe } from './ponte.js?v=127ce6a';

let ponte;

function atender({ acao, ambiente }) {
  const inicio = performance.now();
  const r = ponte.agir({ acao, ambiente });
  const resposta = { r };
  // Só há desenho com cidade aberta: a grade e o fluxo vêm junto, em bytes.
  if (r.botoes != null) Object.assign(resposta, { grade: ponte.grade(), fluxo: ponte.fluxo() });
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
