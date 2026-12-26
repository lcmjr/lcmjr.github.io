// Guarda a cidade fora da página e responde na ordem em que os pedidos chegam: cada ação vira uma resposta do Rust.
import { ponteDe } from './ponte.js?v=c28ea5a';

let ponte;
let enviouMapa = false;

function atender({ acao, ambiente }) {
  const inicio = performance.now();
  const r = ponte.agir({ acao, ambiente });
  const resposta = { r };
  // Só há desenho com cidade aberta: a grade e o fluxo vêm em bytes na abertura ou quando a cidade muda.
  if (r.botoes == null) enviouMapa = false;
  else if (r.salvo != null || !enviouMapa) {
    Object.assign(resposta, { grade: ponte.grade(), fluxo: ponte.fluxo() });
    enviouMapa = true;
  }
  resposta.ms = performance.now() - inicio;
  return resposta;
}

onmessage = ({ data }) => {
  // Instanciar aqui pode ser síncrono, e assim nenhum pedido chega antes da cidade existir.
  if (data.modulo) return void (ponte = ponteDe(new WebAssembly.Instance(data.modulo)));
  try {
    const resposta = atender(data);
    const transferir = [];
    if (resposta.grade) transferir.push(resposta.grade.buffer);
    if (resposta.fluxo) transferir.push(resposta.fluxo.buffer);
    postMessage({ id: data.id, resposta }, transferir);
  } catch (erro) {
    postMessage({ id: data.id, erro: String(erro?.stack ?? erro) });
  }
};
