function projectSwipeRelease(samples, width) {
  const end = samples.at(-1);
  const distance = Math.abs(end.dx);

  // Mide el impulso al soltar, sin contar el movimiento previo a un cambio de sentido.
  const direction = Math.sign(end.dx);
  let start = end;
  for (let i = samples.length - 2; i >= 0; i--) {
    const point = samples[i];
    if (end.time - point.time > 100 || (point.dx - start.dx) * direction > 4) break;
    start = point;
  }
  const travel = (end.dx - start.dx) * direction;
  const speed = travel >= 16 ? travel / Math.max(1, end.time - start.time) : 0;
  const advance = distance >= width / 4 || (distance >= 24 && speed >= 0.5);

  // Cada píxel por milisegundo de velocidad reduce el tiempo restante sin bajar de 80 ms.
  const base = Math.max(120, 360 * (1 - distance / width));
  return { advance, duration: 80 + (base - 80) / (1 + speed) };
}

function setupProjectSlides(detail, reducedMotion) {
  const parts = card => card.querySelectorAll(".detail-layout > :not(.project-nav)");
  const translate = x => `translateX(${x}px)`;
  const offset = step => step === "next" ? window.innerWidth : -window.innerWidth;
  const easing = getComputedStyle(document.documentElement).getPropertyValue("--ease").trim();
  let items;
  let drag;

  function position(card, x) {
    for (const part of parts(card)) part.style.transform = x ? translate(x) : "";
  }

  function slideAnimations(container) {
    return container.getAnimations({ subtree: true }).filter(animation => animation.id === "project-slide");
  }

  // Solo la ficha activa participa en la lectura, el foco y el alto de la página.
  function makeInactive(card) {
    card.setAttribute("inert", "");
    card.querySelector("h1").removeAttribute("id");
    card.dataset.slide = "";
  }

  function settle(current, neighbor, step, gesture, advance) {
    const dx = gesture?.dx ?? 0;
    const distance = offset(step);
    const target = advance ? -distance : 0;
    const duration = advance ? gesture?.duration ?? 360 : 200;
    const outgoing = advance ? current : neighbor;
    function move(card, origin) {
      const frames = [
        { transform: translate(origin + dx) },
        { transform: translate(origin + target) }
      ];
      const options = { id: "project-slide", duration, easing, fill: card === outgoing ? "forwards" : "none" };
      // Todas las piezas comparten los mismos tiempos. La barra permanece en su celda.
      let animation;
      for (const part of parts(card)) {
        part.style.removeProperty("transform");
        animation = part.animate(frames, options);
      }
      if (card === outgoing) animation.onfinish = () => card.remove();
    }
    move(current, 0);
    move(neighbor, distance);
  }

  function show(route, results, step) {
    items = results;
    const gesture = drag;
    drag = null;
    if (!route) {
      detail.replaceChildren();
      return;
    }
    if (!step) {
      detail.replaceChildren(projectView.detail(route));
      return;
    }

    const preview = gesture?.link?.hash === projectView.href(route.project) && gesture.preview;
    const content = preview || projectView.detail(route);
    const current = detail.firstElementChild;
    current.style.top = `${current.getBoundingClientRect().top}px`;
    makeInactive(current);
    content.removeAttribute("inert");
    content.querySelector("h1").id = "detail-title";
    content.dataset.slide = step;
    detail.replaceChildren(content, current);
    settle(current, content, step, preview ? gesture : null, true);
  }

  function cancel() {
    if (drag?.preview) settle(drag.current, drag.preview, drag.link.rel, drag, false);
    drag = null;
  }

  reducedMotion.addEventListener("change", () => {
    if (!reducedMotion.matches) return;
    if (drag?.preview) {
      position(drag.current, 0);
      drag.preview.remove();
      drag.preview = null;
    }
    slideAnimations(detail).forEach(animation => animation.finish());
  });

  detail.addEventListener("touchstart", event => {
    cancel();
    const current = detail.firstElementChild;
    if (event.touches.length !== 1 || window.visualViewport?.scale > 1 ||
        event.target.closest("video, dialog") || !current.querySelector(".project-step")) return;
    drag = { current, start: event.touches[0], samples: [{ dx: 0, time: event.timeStamp }] };
  }, { passive: true });

  function track(event, point) {
    const dx = point.clientX - drag.start.clientX;
    const dy = point.clientY - drag.start.clientY;
    if (!drag.link) {
      // Espera a distinguir un toque, la lectura vertical y un arrastre horizontal.
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dx) < 1.5 * Math.abs(dy)) return cancel();
      detail.querySelector("[inert]")?.remove();
      slideAnimations(drag.current).forEach(animation => animation.cancel());
    }
    if (event.cancelable) event.preventDefault();
    const step = dx === 0 ? drag.link.rel : dx < 0 ? "next" : "prev";
    if (step !== drag.link?.rel) {
      drag.link = drag.current.querySelector(`.project-step[rel="${step}"]`);
      if (!reducedMotion.matches) {
        drag.preview?.remove();
        const origin = drag.current.querySelector(".project-back").hash;
        drag.preview = projectView.detail(projectView.resolve(drag.link.hash, items, origin));
        makeInactive(drag.preview);
        detail.append(drag.preview);
      }
    }
    drag.dx = dx;
    drag.samples.push({ dx, time: event.timeStamp });
    if (drag.preview) {
      position(drag.current, dx);
      position(drag.preview, dx + offset(step));
    }
  }

  detail.addEventListener("touchmove", event => {
    if (!drag) return;
    if (event.touches.length !== 1 || window.visualViewport?.scale > 1) return cancel();
    track(event, event.touches[0]);
  }, { passive: false });
  detail.addEventListener("touchcancel", cancel);
  detail.addEventListener("touchend", event => {
    if (!drag) return;
    if (event.touches.length || event.defaultPrevented || window.visualViewport?.scale > 1) return cancel();
    track(event, event.changedTouches[0]);
    if (!drag?.link) return cancel();
    const release = projectSwipeRelease(drag.samples, window.innerWidth);
    if (!release.advance) return cancel();
    drag.duration = release.duration;
    // Solo un gesto confirmado crea una entrada en el historial.
    drag.link.click();
  });

  return { show };
}
