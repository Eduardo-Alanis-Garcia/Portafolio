function orderFeaturedProjects(items) {
  const priority = item => Number.isFinite(item.orden) ? item.orden : Number.MAX_VALUE;
  return [...items].sort((a, b) => priority(a) - priority(b));
}

function setupProjectCarousel(items, onOpen) {
  const section = document.querySelector(".featured");
  const viewport = section.querySelector("#featured-grid");
  const track = viewport.querySelector(".carousel-track");
  const projects = orderFeaturedProjects(items);
  const cards = projects.map(project => projectView.card(project, true, onOpen));
  const total = cards.length;
  section.hidden = total === 0;
  track.replaceChildren(...cards);
  if (total < 2) return;

  const toggle = section.querySelector("#carousel-toggle");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const canHover = matchMedia("(hover: hover)");
  const pixelsPerSecond = 28;
  const wrap = index => (index % total + total) % total;
  const buttons = cards.map(card => card.querySelector("button"));
  let perView = 0;
  let step = 0;
  let offset = 0;
  let current = -1;
  let destination = null;
  let paused = reducedMotion.matches;
  let visible = false;
  let touch = null;
  let autoFrame;
  let manualFrame;

  function updatePlayback() {
    cancelAnimationFrame(autoFrame);
    const hovering = canHover.matches && section.matches(":hover");
    const focused = section.querySelector(":focus-visible, .project :focus");
    const stopped = toggle.hidden || paused || hovering || !visible || document.hidden ||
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
    if (index === current && track.firstElementChild === cards[first]) return;

    // Recicla la tarjeta que sale sin duplicar sus controles ni interrumpir el movimiento.
    const focused = buttons.indexOf(document.activeElement);
    if (track.lastElementChild === cards[first]) track.prepend(cards[first]);
    else if (track.firstElementChild.nextElementSibling === cards[first]) track.append(track.firstElementChild);
    else if (track.firstElementChild !== cards[first]) {
      track.replaceChildren(...cards.slice(first), ...cards.slice(0, first));
    }
    current = index;
    const end = wrap(current + perView - 1);

    // Las tarjetas parcialmente visibles siguen respondiendo al clic.
    buttons.forEach((button, i) => {
      cards[i].inert = wrap(i - first) > perView;
      button.tabIndex = i === current || i === end ? 0 : -1;
    });
    if (focused >= 0 && buttons[focused].tabIndex < 0) buttons[current].focus({ preventScroll: true });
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
    if (!viewport.clientWidth) return;
    const width = cards[0].getBoundingClientRect().width;
    step = width + parseFloat(getComputedStyle(track).columnGap);
    const size = Math.round(viewport.clientWidth / width);
    const focused = buttons.indexOf(document.activeElement);
    if (size !== perView && focused >= 0) offset = focused;
    perView = size;
    toggle.hidden = total <= perView;
    current = -1;
    render(toggle.hidden ? 0 : offset);
    updatePlayback();
  }).observe(viewport);

  viewport.addEventListener("wheel", event => {
    if (toggle.hidden || event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    cancelAnimationFrame(manualFrame);
    destination = null;
    render(offset + event.deltaX / step);
    updatePlayback();
  }, { passive: false });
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
  section.addEventListener("pointerenter", updatePlayback);
  section.addEventListener("pointerleave", updatePlayback);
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
}
