// Gestures of menu lower, as the Luiz pediu: swipe NO MENU navega
// (horizontal swap of subcategoria/category, as pages) and the
// vertical in handle rises/falls the sheet (mini returns screen pro map).
// About the cards the same swipe rola the carrossel and, to pass of
// edge, becomes page — one gesture only, without area morta in menu.
// Logic pura separate of gesture to test without browser
// (scripts/sheet-snap.mjs).

/** Destination of snap: state current ('mini'|'open'), deslocamento of
    finger in px (positivo = to low) and speed in px/ms.
    Returns 'mini' | 'open' | 'closed' | 'tap' (alterna). */
export function destinationOfSwipe(state, dy, speed = 0) {
  if (Math.abs(dy) < 8 && Math.abs(speed) < 0.3) return 'tap';
  const falls = dy > 64 || speed > 0.45;
  const rises = dy < -64 || speed < -0.45;
  if (falls) return state === 'open' ? 'mini' : 'closed';
  if (rises) return 'open';
  return state;
}

/** Page destination of swipe horizontal: deslizar to left advances,
    to right return; without pass of pontas (who calls decides if in
    edge swap of category). Returns the index destination. */
export function pageOfSwipe(dx, speed, current, total) {
  if (total < 1) return current;
  const advances = dx < -48 || speed < -0.45;
  const goesBack = dx > 48 || speed > 0.45;
  if (advances) return Math.min(total - 1, current + 1);
  if (goesBack) return Math.max(0, current - 1);
  return current;
}

/** Drag over the carrossel: rolagem initial, deslocamento of finger
    (negativo = to left) and rolagem máxima. Returns where the
    carrossel for and the excess beyond of edge (positivo in end,
    negativo in start) — is the excess that becomes swap of page. */
export function carouselExcess(start, dx, maximum) {
  const wanted = start - dx;
  const scroll = Math.max(0, Math.min(maximum, wanted));
  return { scroll, excess: wanted - scroll };
}

/** Excess beyond of edge becomes page: drag long, or short and fast
    in steering of edge. Returns +1 (advances), -1 (return) or 0. */
export function pageOfExcess(excess, speed) {
  if (excess > 56 || (excess > 24 && speed < -0.45)) return 1;
  if (excess < -56 || (excess < -24 && speed > 0.45)) return -1;
  return 0;
}

/** Swipe horizontal in any point of menu. Outside of cards follows
    the finger with resistance and in release calls `swap(direction)`. About
    the cards rola the carrossel (with inertia and encaixe in card) and only
    the excess beyond of edge swap of page. Axle locks in first
    movement dominante: vertical is rolagem of sheet/handle, not page.
    Click where the finger pousou is suprimido after deslizar (with deadline,
    to not engolir the next tap if the click not vier). */
export function connectSwipeMenu(sheet, swap) {
  let gesture = null;
  let suppressUntil = 0;
  let animation = 0;
  sheet.addEventListener('click', (e) => {
    if (performance.now() > suppressUntil) return;
    suppressUntil = 0;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  const snap = (cards, speed) => {
    // Inertia curta and encaixe in start of card more next.
    const maximum = cards.scrollWidth - cards.clientWidth;
    const step = cards.children.length > 1
      ? cards.children[1].offsetLeft - cards.children[0].offsetLeft : 0;
    let target = cards.scrollLeft - speed * 80;
    if (step > 0) target = Math.round(target / step) * step;
    target = Math.max(0, Math.min(maximum, target));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cards.scrollLeft = target;
      return;
    }
    const from = cards.scrollLeft;
    const t0 = performance.now();
    const stepAnim = (t) => {
      const k = Math.min(1, (t - t0) / 220);
      cards.scrollLeft = from + (target - from) * (1 - (1 - k) ** 3);
      if (k < 1) animation = requestAnimationFrame(stepAnim);
    };
    animation = requestAnimationFrame(stepAnim);
  };
  sheet.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    cancelAnimationFrame(animation);
    const cards = e.target.closest('#cards');
    gesture = {
      id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(),
      dx: 0, axis: null, cards,
      start: cards ? cards.scrollLeft : 0, excess: 0,
      samples: [{ x: e.clientX, t: performance.now() }],
    };
  });
  sheet.addEventListener('pointermove', (e) => {
    if (!gesture || e.pointerId !== gesture.id) return;
    const dx = e.clientX - gesture.x;
    const dy = e.clientY - gesture.y;
    if (!gesture.axis && Math.hypot(dx, dy) > 12) {
      gesture.axis = Math.abs(dx) > Math.abs(dy) * 1.4 ? 'x' : 'y';
      if (gesture.axis === 'x') {
        sheet.setPointerCapture?.(e.pointerId);
        sheet.classList.add('sheet-sliding');
      }
    }
    if (gesture.axis !== 'x') return;
    gesture.dx = dx;
    gesture.samples.push({ x: e.clientX, t: performance.now() });
    gesture.samples = gesture.samples.filter((a) => performance.now() - a.t < 90);
    if (gesture.cards) {
      const maximum = gesture.cards.scrollWidth - gesture.cards.clientWidth;
      const { scroll, excess } = carouselExcess(gesture.start, dx, maximum);
      gesture.excess = excess;
      gesture.cards.scrollLeft = scroll;
      // Only the excess move the menu integer, with resistance.
      const follow = Math.max(-72, Math.min(72, -excess * 0.35));
      sheet.style.setProperty('--swipe-x', `${follow}px`);
    } else {
      sheet.style.setProperty('--swipe-x', `${Math.max(-72, Math.min(72, dx * 0.35))}px`);
    }
  });
  const release = (e) => {
    if (!gesture || e.pointerId !== gesture.id) return;
    const g = gesture;
    gesture = null;
    sheet.classList.remove('sheet-sliding');
    sheet.style.removeProperty('--swipe-x');
    if (g.axis !== 'x') return;
    if (Math.abs(g.dx) > 8) suppressUntil = performance.now() + 250;
    const first = g.samples[0];
    const last = g.samples.at(-1);
    const rawVelocity = last && last.t > first.t
      ? (last.x - first.x) / (last.t - first.t) : 0;
    const v = Math.max(-2.5, Math.min(2.5, rawVelocity));
    if (g.cards) {
      const direction = pageOfExcess(g.excess, v);
      if (direction) { navigator.vibrate?.(8); swap(direction); }
      else snap(g.cards, v);
      return;
    }
    const direction = g.dx < -48 || v < -0.45 ? 1 : g.dx > 48 || v > 0.45 ? -1 : 0;
    if (direction) { navigator.vibrate?.(8); swap(direction); }
  };
  sheet.addEventListener('pointerup', release);
  sheet.addEventListener('pointercancel', release);
  sheet.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') swap(1);
    if (e.key === 'ArrowLeft') swap(-1);
  });
}

/** Connects the gesture num sheet. `alca` is the area of drag (handle+header);
    cards and scroll internal not pass per here, then not conflita.
    `close` is call when the snap sends close. */
export function connectSwipe(sheet, handle, close) {
  let gesture = null;
  const apply = (destination) => {
    if (destination === 'closed') return close();
    const mini = destination === 'tap' ? !sheet.classList.contains('sheet-mini') : destination === 'mini';
    sheet.classList.toggle('sheet-mini', mini);
    sheet.dataset.sheet = mini ? 'mini' : 'open';
    handle.setAttribute('aria-expanded', String(!mini));
  };
  handle.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button:not(.sheet-handle)')) return;
    gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dy: 0 };
    handle.setPointerCapture?.(e.pointerId);
    sheet.classList.add('sheet-dragging');
  });
  handle.addEventListener('pointermove', (e) => {
    if (!gesture || e.pointerId !== gesture.id) return;
    // Horizontal dominante is navigation of page (ligarSwipeMenu), not
    // rises/falls: releases the sheet and leaves the other gesture mandar.
    if (Math.abs(e.clientX - gesture.x) > Math.abs(e.clientY - gesture.y) * 1.4 + 12) {
      sheet.classList.remove('sheet-dragging');
      sheet.style.transform = '';
      gesture = null;
      return;
    }
    gesture.dy = e.clientY - gesture.y;
    // Follows the finger with resistance in pontas; the snap decides in release.
    const mini = sheet.classList.contains('sheet-mini');
    const limit = mini ? [-140, 120] : [-24, 220];
    const dy = Math.max(limit[0], Math.min(limit[1], gesture.dy));
    sheet.style.transform = `translateY(${dy}px)`;
  });
  const release = (e) => {
    if (!gesture || e.pointerId !== gesture.id) return;
    const dt = Math.max(1, performance.now() - gesture.t);
    const state = sheet.classList.contains('sheet-mini') ? 'mini' : 'open';
    sheet.classList.remove('sheet-dragging');
    sheet.style.transform = '';
    apply(destinationOfSwipe(state, gesture.dy, gesture.dy / dt));
    gesture = null;
  };
  handle.addEventListener('pointerup', release);
  handle.addEventListener('pointercancel', release);
  handle.addEventListener('keydown', (e) => {
    if ((e.key !== 'Enter' && e.key !== ' ') || e.target.closest('button:not(.sheet-handle)')) return;
    e.preventDefault();
    apply('tap');
  });
}
