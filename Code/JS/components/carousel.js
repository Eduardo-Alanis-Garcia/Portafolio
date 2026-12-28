function orderFeaturedProjects(items) {
  const priority = item => Number.isFinite(item.orden) ? item.orden : Number.MAX_VALUE;
  return [...items].sort((a, b) => priority(a) - priority(b));
}

function setupProjectCarousel(items) {
  const section = document.querySelector(".featured");
  const viewport = section.querySelector("#featured-grid");
  const track = viewport.querySelector(".carousel-track");
  const projects = orderFeaturedProjects(items);
  const total = projects.length;
  section.hidden = total === 0;
  if (!total) return;
  const cards = new Map([[0, projectView.card(projects[0], true)]]);
  track.replaceChildren(cards.get(0));
  if (total < 2) return;

  const toggle = section.querySelector("#carousel-toggle");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const pixelsPerSecond = 28;
  const wrap = index => (index % total + total) % total;
  let perView = 0;
  let step = 0;
  let offset = 0;
  let current = -1;
  let destination = null;
  let paused = reducedMotion.matches;
  let visible = false;
  let hovered = false;
  let touch = null;
  let autoFrame;
  let manualFrame;

  function updatePlayback() {
    cancelAnimationFrame(autoFrame);
    const focused = section.querySelector(":focus-visible, .project :focus");
    const stopped = toggle.hidden || paused || hovered || !visible || document.hidden ||
      touch || destination !== null || (focused && focused !== toggle) || document.querySelector("dialog[open]");
    if (stopped) return;

    let previous = performance.now();
    function advance(now) {
      const elapsed = Math.max(0, Math.min(now - previous, 100));
      previous = now;
      render(offset + pixelsPerSecond * elapsed / (1000 * step));
      autoFrame = requestAnimationFrame(advance);
    }
    autoFrame = requestAnimationFrame(advance);
  }

  function setPaused(value) {
    paused = value;
    const label = paused ? "Reproducir carrusel" : "Pausar carrusel";
    toggle.title = label;
    toggle.setAttribute("aria-label", label);
    toggle.querySelector("use").setAttribute("href", paused ? "#play" : "#pause");
    updatePlayback();
  }

  function render(value) {
    offset = value;
    const whole = Math.floor(offset);
    const first = wrap(whole);
    const index = wrap(Math.round(offset));
    track.style.transform = `translate3d(${-(offset - whole) * step}px, 0, 0)`;
    if (index === current && track.firstElementChild === cards.get(first)) return;
    current = index;
    const focused = track.contains(document.activeElement) ? document.activeElement : null;

    // Conserva las tarjetas visibles y solo una más para entrar por el borde.
    const count = Math.min(total, perView + 1);
    for (const [i, card] of cards) {
      if (wrap(i - first) >= count) {
        card.remove();
        cards.delete(i);
      }
    }
    for (let position = 0; position < count; position++) {
      const i = wrap(first + position);
      if (!cards.has(i)) cards.set(i, projectView.card(projects[i], true));
      const card = cards.get(i);
      const slot = track.children[position];
      if (card !== slot) track.insertBefore(card, slot || null);
      card.querySelector("a").tabIndex = wrap(i - current) < perView ? 0 : -1;
    }
    if (focused) {
      const target = focused.isConnected && focused.tabIndex === 0 ? focused : cards.get(current).querySelector("a");
      target.focus({ preventScroll: true });
    }
  }

  function stopSlide() {
    cancelAnimationFrame(manualFrame);
    destination = null;
  }

  function move(direction) {
    if (toggle.hidden) return;
    cancelAnimationFrame(manualFrame);
    const start = offset;
    destination = (destination ?? Math.round(start)) + direction;
    const started = performance.now();
    function slide(now) {
      const t = reducedMotion.matches ? 1 : Math.min(1, (now - started) / 450);
      render(start + (destination - start) * (1 - Math.cos(Math.PI * t)) / 2);
      if (t < 1) manualFrame = requestAnimationFrame(slide);
      else {
        destination = null;
        updatePlayback();
      }
    }
    updatePlayback();
    manualFrame = requestAnimationFrame(slide);
  }

  new ResizeObserver(() => {
    if (!viewport.clientWidth) {
      cancelAnimationFrame(autoFrame);
      stopSlide();
      return;
    }
    const width = track.firstElementChild.getBoundingClientRect().width;
    step = width + parseFloat(getComputedStyle(track).columnGap);
    const size = Math.round(viewport.clientWidth / width);
    if (size !== perView) {
      current = -1;
      for (const [i, card] of cards) {
        if (card.contains(document.activeElement)) offset = i;
      }
    }
    perView = size;
    toggle.hidden = total <= perView;
    render(toggle.hidden ? 0 : offset);
    updatePlayback();
  }).observe(viewport);

  viewport.addEventListener("wheel", event => {
    if (toggle.hidden || event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    stopSlide();
    render(offset + event.deltaX / step);
    updatePlayback();
  }, { passive: false });
  viewport.addEventListener("pointerenter", event => {
    hovered = event.pointerType === "mouse";
    updatePlayback();
  });
  viewport.addEventListener("pointerleave", () => {
    hovered = false;
    updatePlayback();
  });
  viewport.addEventListener("click", event => {
    if (event.target.closest("a")) stopSlide();
  });
  toggle.addEventListener("click", () => setPaused(!paused));
  section.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  });

  viewport.addEventListener("touchstart", event => {
    touch = event.touches[0];
    updatePlayback();
  }, { passive: true });
  viewport.addEventListener("touchend", event => {
    if (!touch) return;
    const dx = touch.clientX - event.changedTouches[0].clientX;
    const dy = touch.clientY - event.changedTouches[0].clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(30, Math.abs(dy))) move(Math.sign(dx));
    else updatePlayback();
  });
  viewport.addEventListener("touchcancel", () => {
    touch = null;
    updatePlayback();
  });
  section.addEventListener("focusin", updatePlayback);
  section.addEventListener("focusout", updatePlayback);
  document.addEventListener("visibilitychange", updatePlayback);
  document.addEventListener("toggle", event => {
    if (event.target.matches("dialog")) updatePlayback();
  }, true);
  reducedMotion.addEventListener("change", () => setPaused(reducedMotion.matches));
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }).observe(viewport);
  setPaused(paused);

  // Al recargar una ficha o recorrer el historial, la tarjeta puede haber salido del carrusel.
  return function revealProject(hash) {
    const index = projects.findIndex(project => projectView.href(project) === hash);
    if (index >= 0 && cards.get(index)?.querySelector("a").tabIndex !== 0) render(index);
  };
}
