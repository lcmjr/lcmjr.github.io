// Aviso do topo como notificação: ícone com ponto quando chega texto
// novo, clique abre a mensagem, clique no ícone fecha de volta.
// Clicar no texto aberto mantém a ação do aviso (Rust), como antes.
const SINO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';

export function ligarAviso(aoClicarTexto) {
  const aviso = document.getElementById('aviso');
  if (!aviso) return;
  let textoAtual = '';

  const vestir = () => {
    const texto = aviso.querySelector('.aviso-texto')?.textContent ?? aviso.textContent.trim();
    if (!texto || texto === textoAtual && aviso.querySelector('.aviso-icone')) return;
    const novo = texto !== textoAtual;
    textoAtual = texto;
    aviso.innerHTML = `<span class="aviso-icone">${SINO}</span><span class="aviso-texto"></span>`;
    aviso.querySelector('.aviso-texto').textContent = texto;
    if (novo) {
      aviso.classList.remove('aberto');
      aviso.classList.add('novo');
    }
    aviso.setAttribute('aria-expanded', String(aviso.classList.contains('aberto')));
    aviso.setAttribute('aria-label', `Aviso: ${texto}`);
  };

  new MutationObserver(vestir).observe(aviso, { childList: true, characterData: true, subtree: true });
  vestir();

  aviso.addEventListener('click', (ev) => {
    if (!aviso.classList.contains('aberto')) {
      aviso.classList.add('aberto');
      aviso.classList.remove('novo');
      aviso.setAttribute('aria-expanded', 'true');
      return;
    }
    if (ev.target.closest('.aviso-icone')) {
      aviso.classList.remove('aberto');
      aviso.setAttribute('aria-expanded', 'false');
      return;
    }
    aoClicarTexto();
  });
}
