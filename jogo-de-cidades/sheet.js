// Gestos do menu inferior, como o Luiz pediu: swipe NO MENU navega
// (horizontal troca de subcategoria/categoria, como páginas) e o
// vertical na alça sobe/desce o sheet (mini devolve tela pro mapa).
// Sobre os cartões o mesmo swipe rola o carrossel e, ao passar da
// borda, vira página — um gesto só, sem área morta no menu.
// Lógica pura separada do gesto pra testar sem navegador
// (scripts/sheet-snap.mjs).

/** Destino do snap: estado atual ('mini'|'aberto'), deslocamento do
    dedo em px (positivo = pra baixo) e velocidade em px/ms.
    Devolve 'mini' | 'aberto' | 'fechado' | 'toque' (alterna). */
export function destinoDoSwipe(estado, dy, velocidade = 0) {
  if (Math.abs(dy) < 8 && Math.abs(velocidade) < 0.3) return 'toque';
  const desce = dy > 64 || velocidade > 0.45;
  const sobe = dy < -64 || velocidade < -0.45;
  if (desce) return estado === 'aberto' ? 'mini' : 'fechado';
  if (sobe) return 'aberto';
  return estado;
}

/** Página destino do swipe horizontal: deslizar pra esquerda avança,
    pra direita volta; sem passar das pontas (quem chama decide se na
    borda troca de categoria). Devolve o índice destino. */
export function paginaDoSwipe(dx, velocidade, atual, total) {
  if (total < 1) return atual;
  const avanca = dx < -48 || velocidade < -0.45;
  const volta = dx > 48 || velocidade > 0.45;
  if (avanca) return Math.min(total - 1, atual + 1);
  if (volta) return Math.max(0, atual - 1);
  return atual;
}

/** Arrasto sobre o carrossel: rolagem inicial, deslocamento do dedo
    (negativo = pra esquerda) e rolagem máxima. Devolve onde o
    carrossel para e o excesso além da borda (positivo no fim,
    negativo no começo) — é o excesso que vira troca de página. */
export function excessoDoCarrossel(inicio, dx, maximo) {
  const desejada = inicio - dx;
  const rolagem = Math.max(0, Math.min(maximo, desejada));
  return { rolagem, excesso: desejada - rolagem };
}

/** Excesso além da borda vira página: arrasto longo, ou curto e rápido
    na direção da borda. Devolve +1 (avança), -1 (volta) ou 0. */
export function paginaDoExcesso(excesso, velocidade) {
  if (excesso > 56 || (excesso > 24 && velocidade < -0.45)) return 1;
  if (excesso < -56 || (excesso < -24 && velocidade > 0.45)) return -1;
  return 0;
}

/** Swipe horizontal em qualquer ponto do menu. Fora dos cartões segue
    o dedo com resistência e no soltar chama `trocar(direcao)`. Sobre
    os cartões rola o carrossel (com inércia e encaixe no cartão) e só
    o excesso além da borda troca de página. Eixo trava no primeiro
    movimento dominante: vertical é rolagem do sheet/alça, não página.
    Clique onde o dedo pousou é suprimido após deslizar (com prazo,
    pra não engolir o próximo toque se o clique não vier). */
export function ligarSwipeMenu(sheet, trocar) {
  let gesto = null;
  let suprimirAte = 0;
  let animacao = 0;
  sheet.addEventListener('click', (e) => {
    if (performance.now() > suprimirAte) return;
    suprimirAte = 0;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  const encaixar = (cartoes, velocidade) => {
    // Inércia curta e encaixe no início do cartão mais próximo.
    const maximo = cartoes.scrollWidth - cartoes.clientWidth;
    const passo = cartoes.children.length > 1
      ? cartoes.children[1].offsetLeft - cartoes.children[0].offsetLeft : 0;
    let alvo = cartoes.scrollLeft - velocidade * 80;
    if (passo > 0) alvo = Math.round(alvo / passo) * passo;
    alvo = Math.max(0, Math.min(maximo, alvo));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cartoes.scrollLeft = alvo;
      return;
    }
    const de = cartoes.scrollLeft;
    const t0 = performance.now();
    const passoAnim = (t) => {
      const k = Math.min(1, (t - t0) / 220);
      cartoes.scrollLeft = de + (alvo - de) * (1 - (1 - k) ** 3);
      if (k < 1) animacao = requestAnimationFrame(passoAnim);
    };
    animacao = requestAnimationFrame(passoAnim);
  };
  sheet.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    cancelAnimationFrame(animacao);
    const cartoes = e.target.closest('#cartoes');
    gesto = {
      id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(),
      dx: 0, eixo: null, cartoes,
      inicio: cartoes ? cartoes.scrollLeft : 0, excesso: 0,
      amostras: [{ x: e.clientX, t: performance.now() }],
    };
  });
  sheet.addEventListener('pointermove', (e) => {
    if (!gesto || e.pointerId !== gesto.id) return;
    const dx = e.clientX - gesto.x;
    const dy = e.clientY - gesto.y;
    if (!gesto.eixo && Math.hypot(dx, dy) > 12) {
      gesto.eixo = Math.abs(dx) > Math.abs(dy) * 1.4 ? 'x' : 'y';
      if (gesto.eixo === 'x') {
        sheet.setPointerCapture?.(e.pointerId);
        sheet.classList.add('sheet-deslizando');
      }
    }
    if (gesto.eixo !== 'x') return;
    gesto.dx = dx;
    gesto.amostras.push({ x: e.clientX, t: performance.now() });
    gesto.amostras = gesto.amostras.filter((a) => performance.now() - a.t < 90);
    if (gesto.cartoes) {
      const maximo = gesto.cartoes.scrollWidth - gesto.cartoes.clientWidth;
      const { rolagem, excesso } = excessoDoCarrossel(gesto.inicio, dx, maximo);
      gesto.excesso = excesso;
      gesto.cartoes.scrollLeft = rolagem;
      // Só o excesso move o menu inteiro, com resistência.
      const seguir = Math.max(-72, Math.min(72, -excesso * 0.35));
      sheet.style.setProperty('--swipe-x', `${seguir}px`);
    } else {
      sheet.style.setProperty('--swipe-x', `${Math.max(-72, Math.min(72, dx * 0.35))}px`);
    }
  });
  const soltar = (e) => {
    if (!gesto || e.pointerId !== gesto.id) return;
    const g = gesto;
    gesto = null;
    sheet.classList.remove('sheet-deslizando');
    sheet.style.removeProperty('--swipe-x');
    if (g.eixo !== 'x') return;
    if (Math.abs(g.dx) > 8) suprimirAte = performance.now() + 250;
    const primeira = g.amostras[0];
    const ultima = g.amostras.at(-1);
    const vBruta = ultima && ultima.t > primeira.t
      ? (ultima.x - primeira.x) / (ultima.t - primeira.t) : 0;
    const v = Math.max(-2.5, Math.min(2.5, vBruta));
    if (g.cartoes) {
      const direcao = paginaDoExcesso(g.excesso, v);
      if (direcao) { navigator.vibrate?.(8); trocar(direcao); }
      else encaixar(g.cartoes, v);
      return;
    }
    const direcao = g.dx < -48 || v < -0.45 ? 1 : g.dx > 48 || v > 0.45 ? -1 : 0;
    if (direcao) { navigator.vibrate?.(8); trocar(direcao); }
  };
  sheet.addEventListener('pointerup', soltar);
  sheet.addEventListener('pointercancel', soltar);
  sheet.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') trocar(1);
    if (e.key === 'ArrowLeft') trocar(-1);
  });
}

/** Liga o gesto num sheet. `alca` é a área de arrasto (alça+cabeçalho);
    cartões e scroll interno não passam por aqui, então não conflita.
    `fechar` é chamado quando o snap manda fechar. */
export function ligarSwipe(sheet, alca, fechar) {
  let gesto = null;
  const aplicar = (destino) => {
    if (destino === 'fechado') return fechar();
    const mini = destino === 'toque' ? !sheet.classList.contains('sheet-mini') : destino === 'mini';
    sheet.classList.toggle('sheet-mini', mini);
    sheet.dataset.sheet = mini ? 'mini' : 'aberto';
    alca.setAttribute('aria-expanded', String(!mini));
  };
  alca.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button:not(.sheet-alca)')) return;
    gesto = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dy: 0 };
    alca.setPointerCapture?.(e.pointerId);
    sheet.classList.add('sheet-arrastando');
  });
  alca.addEventListener('pointermove', (e) => {
    if (!gesto || e.pointerId !== gesto.id) return;
    // Horizontal dominante é navegação de página (ligarSwipeMenu), não
    // sobe/desce: solta o sheet e deixa o outro gesto mandar.
    if (Math.abs(e.clientX - gesto.x) > Math.abs(e.clientY - gesto.y) * 1.4 + 12) {
      sheet.classList.remove('sheet-arrastando');
      sheet.style.transform = '';
      gesto = null;
      return;
    }
    gesto.dy = e.clientY - gesto.y;
    // Segue o dedo com resistência nas pontas; o snap decide no soltar.
    const mini = sheet.classList.contains('sheet-mini');
    const limite = mini ? [-140, 120] : [-24, 220];
    const dy = Math.max(limite[0], Math.min(limite[1], gesto.dy));
    sheet.style.transform = `translateY(${dy}px)`;
  });
  const soltar = (e) => {
    if (!gesto || e.pointerId !== gesto.id) return;
    const dt = Math.max(1, performance.now() - gesto.t);
    const estado = sheet.classList.contains('sheet-mini') ? 'mini' : 'aberto';
    sheet.classList.remove('sheet-arrastando');
    sheet.style.transform = '';
    aplicar(destinoDoSwipe(estado, gesto.dy, gesto.dy / dt));
    gesto = null;
  };
  alca.addEventListener('pointerup', soltar);
  alca.addEventListener('pointercancel', soltar);
  alca.addEventListener('keydown', (e) => {
    if ((e.key !== 'Enter' && e.key !== ' ') || e.target.closest('button:not(.sheet-alca)')) return;
    e.preventDefault();
    aplicar('toque');
  });
}
