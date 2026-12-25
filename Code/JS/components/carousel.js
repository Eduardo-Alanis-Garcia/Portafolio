function orderFeaturedProjects(items) {
  const priority = item => Number.isFinite(item.orden) ? item.orden : Number.MAX_VALUE;
  return [...items].sort((a, b) => priority(a) - priority(b));
}

// En pantallas amplias el desplazamiento vertical recorre los proyectos. En las demás es una lista
// que se desliza con el dedo. En ningún caso avanza sola.
function setupFeaturedProjects(items, limit = 5) {
  const section = document.querySelector(".featured");
  const viewport = section.querySelector("#featured-grid");
  const track = viewport.querySelector(".carousel-track");
  const end = track.querySelector(".rail-end");
  const projects = orderFeaturedProjects(items).slice(0, limit);
  const cards = projects.map(project => projectView.card(project, true));
  section.hidden = !cards.length;
  if (!cards.length) return;
  end.querySelector("strong").textContent = `Ver los ${items.length} proyectos`;
  end.before(...cards);

  function show(slide, behavior = "smooth") {
    const inset = parseFloat(getComputedStyle(track).paddingInlineStart) || 0;
    const left = slide.offsetLeft - inset;
    if (!motion.pinned(section)) {
      viewport.scrollTo({ left, behavior });
      return;
    }
    const overflow = track.scrollWidth - innerWidth;
    const top = section.getBoundingClientRect().top + scrollY;
    const travel = section.offsetHeight - innerHeight;
    scrollTo({ top: top + Math.min(1, left / overflow) * travel, behavior });
  }

  section.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const slides = [...track.children];
    const current = slides.indexOf(event.target.closest(".carousel-track > *"));
    const next = slides[current + (event.key === "ArrowLeft" ? -1 : 1)];
    if (current < 0 || !next) return;
    event.preventDefault();
    (next.querySelector("a") || next).focus({ preventScroll: true });
  });
  // El riel fijo no tiene barra de desplazamiento, así que el foco lleva la página hasta la tarjeta.
  track.addEventListener("focusin", event => {
    if (event.target.matches(":focus-visible")) show(event.target.closest(".carousel-track > *"));
  });
  viewport.addEventListener("wheel", event => {
    if (!motion.pinned(section) || event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    scrollBy({ top: event.deltaX, behavior: "instant" });
  }, { passive: false });
}
