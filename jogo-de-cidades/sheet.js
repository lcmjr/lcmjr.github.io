// Gestures of menu lower: horizontal drag only rolls the card carousel
// (Luiz, 2027-01-02: no swipe that swaps menu/category -- category changes
// only by the dock buttons, subcategory only by its sub-tab buttons) and
// the vertical in handle rises/falls the sheet (mini returns screen pro map).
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

/** Drag over the carrossel: rolagem initial, deslocamento of finger
    (negativo = to left) and rolagem máxima. Returns where the carrossel
    stops, clamped at the edges: past the edge nothing else happens. */
export function carouselScroll(start, dx, maximum) {
  return Math.max(0, Math.min(maximum, start - dx));
}

/** Horizontal drag on the cards rolls the carrossel (with inertia and
    encaixe in card), clamped at the edges. Anywhere else in the menu a
    horizontal swipe does nothing: it never swaps subcategory/category.
    Axle locks in first movement dominante: vertical is rolagem of
    sheet/handle. Click where the finger pousou is suprimido after
    deslizar (with deadline, to not engolir the next tap if the click
    not vier). */
export function connectCarousel(sheet) {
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
      start: cards ? cards.scrollLeft : 0,
      samples: [{ x: e.clientX, t: performance.now() }],
    };
  });
  sheet.addEventListener('pointermove', (e) => {
    if (!gesture || e.pointerId !== gesture.id) return;
    const dx = e.clientX - gesture.x;
    const dy = e.clientY - gesture.y;
    if (!gesture.axis && Math.hypot(dx, dy) > 12) {
      gesture.axis = Math.abs(dx) > Math.abs(dy) * 1.4 ? 'x' : 'y';
      if (gesture.axis === 'x' && gesture.cards) {
        sheet.setPointerCapture?.(e.pointerId);
      }
    }
    if (gesture.axis !== 'x' || !gesture.cards) return;
    gesture.dx = dx;
    gesture.samples.push({ x: e.clientX, t: performance.now() });
    gesture.samples = gesture.samples.filter((a) => performance.now() - a.t < 90);
    const maximum = gesture.cards.scrollWidth - gesture.cards.clientWidth;
    gesture.cards.scrollLeft = carouselScroll(gesture.start, dx, maximum);
  });
  const release = (e) => {
    if (!gesture || e.pointerId !== gesture.id) return;
    const g = gesture;
    gesture = null;
    if (g.axis !== 'x' || !g.cards) return;
    if (Math.abs(g.dx) > 8) suppressUntil = performance.now() + 250;
    const first = g.samples[0];
    const last = g.samples.at(-1);
    const rawVelocity = last && last.t > first.t
      ? (last.x - first.x) / (last.t - first.t) : 0;
    const v = Math.max(-2.5, Math.min(2.5, rawVelocity));
    snap(g.cards, v);
  };
  sheet.addEventListener('pointerup', release);
  sheet.addEventListener('pointercancel', release);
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
    // Horizontal dominante is the carrossel, not rises/falls: releases
    // the sheet and leaves the other gesture mandar.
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
