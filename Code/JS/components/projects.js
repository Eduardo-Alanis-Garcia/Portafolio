const projectCatalog = (() => {
  const page = document.querySelector("#proyectos");
  const catalog = document.querySelector("#catalog");
  const search = document.querySelector("#search-projects");
  const resultCount = document.querySelector("#result-count");
  const reset = document.querySelector("#reset-search");
  const categories = [...new Set(projects.map(project => project.category))];
  const all = categories.includes("Todos") ? "Todos los proyectos" : "Todos";
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const easing = getComputedStyle(document.documentElement).getPropertyValue("--ease").trim();
  const animations = new Set();
  const leaving = document.createElement("div");
  leaving.className = "catalog-leaving";
  leaving.inert = true;
  let category = all;
  let results = projects;
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting && entry.target === catalog.lastElementChild)) {
      appendBatch();
    }
  });

  function appendBatch(minimum = 0, animate = true, previous) {
    const start = catalog.childElementCount;
    if (page.hidden || start >= results.length) return;
    const columns = catalog.clientWidth > 635 ? 2 : 1;
    const batch = start ? columns : columns * 2;
    const end = Math.max(start + batch, minimum);
    observer.disconnect();
    const cards = results.slice(start, end).map(project =>
      previous?.get(project)?.card || projectView.card(project, false)
    );
    if (animate) cards.forEach(card => card.setAttribute("data-sc-in", ""));
    catalog.append(...cards);
    if (animate) motion.refresh();
    if (catalog.childElementCount < results.length) observer.observe(catalog.lastElementChild);
  }

  // Al tabular, el siguiente enlace debe existir antes de salir de la última tarjeta.
  catalog.addEventListener("focusin", event => {
    if (catalog.lastElementChild?.contains(event.target)) appendBatch();
  });

  function snapshot(card = null) {
    return {
      section: "#proyectos", top: window.scrollY, card,
      catalog: { category, query: search.value, count: catalog.childElementCount }
    };
  }

  // Guarda la posición en pantalla incluso si el filtro anterior todavía está en movimiento.
  function visibleCards(previous) {
    const visible = new Map();
    [...catalog.children].forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const project = results[index];
      if ((rect.bottom <= 0 || rect.top >= innerHeight) && !previous?.has(project)) return;
      visible.set(project, { card, rect, opacity: Number(getComputedStyle(card).opacity) });
    });
    return visible;
  }

  function clearLeaving() {
    leaving.remove();
    leaving.replaceChildren();
  }

  function stopAnimations() {
    for (const animation of animations) animation.cancel();
    animations.clear();
    clearLeaving();
  }

  function animateFilter(previous) {
    const next = visibleCards(previous);
    const origin = catalog.getBoundingClientRect();
    const delay = previous.size ? 80 : 0;
    for (const [project, { card, rect }] of next) {
      const old = previous.get(project);
      previous.delete(project);
      const dx = old ? old.rect.left - rect.left : 0;
      const dy = old ? old.rect.top - rect.top : 10;
      if (!dx && !dy && old?.opacity === 1) continue;
      // Las tarjetas que cambian de lugar pasan por delante de las que llegan.
      const zIndex = old ? 1 : 0;
      const animation = card.animate([
        { transform: `translate(${dx}px, ${dy}px)`, opacity: old?.opacity ?? 0, zIndex },
        { transform: "none", opacity: 1, zIndex }
      ], { duration: old ? 340 : 260, delay: old ? 0 : delay, fill: "backwards", easing });
      animations.add(animation);
      animation.onfinish = () => animations.delete(animation);
    }

    // Las salidas quedan fuera de la cuadrícula, del recuento y del orden de tabulación.
    if (!previous.size || !next.size) return;
    for (const { card, rect, opacity } of previous.values()) {
      Object.assign(card.style, {
        left: `${rect.left - origin.left}px`, top: `${rect.top - origin.top}px`,
        width: `${rect.width}px`, height: `${rect.height}px`, opacity
      });
      leaving.append(card);
    }
    catalog.before(leaving);
    const fade = leaving.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 115, easing: "ease-out" });
    animations.add(fade);
    fade.onfinish = () => {
      animations.delete(fade);
      clearLeaving();
    };
  }

  reducedMotion.addEventListener("change", stopAnimations);

  function filterProjects(animate) {
    observer.disconnect();
    const previous = animate && !page.hidden && !reducedMotion.matches ? visibleCards() : null;
    if (animations.size) stopAnimations();
    catalog.replaceChildren();
    // El cambio de categoría sustituye a la entrada por desplazamiento de estas tarjetas.
    previous?.forEach(({ card }) => {
      card.removeAttribute("data-sc-in");
      card.classList.remove("sc-in");
    });
    results = projects.filter(project =>
      (category === all || project.category === category) && matchesProject(project, search.value)
    );
    resultCount.textContent = !projects.length ? "Todavía no hay proyectos publicados."
      : results.length ? `${results.length} de ${projects.length} proyectos`
      : "No hay proyectos que coincidan. Prueba otra búsqueda o cambia el filtro.";
    reset.hidden = !projects.length || results.length > 0;
    appendBatch(0, false, previous);
    if (previous) animateFilter(previous);
    // Adelante debe recuperar el filtro actual aunque no se haya abierto otra ficha.
    if (!page.hidden && location.hash === "#proyectos") history.replaceState(snapshot(), "");
  }

  const selectCategory = setupFilters(document.querySelector("#categories"), [all, ...categories], label => {
    if (category === label) return;
    category = label;
    filterProjects(true);
  });
  // Al escribir, los resultados cambian en cada tecla y animarlos distraería.
  search.addEventListener("input", () => filterProjects(false));

  function searchProjects(query = "", filter = all) {
    search.value = query;
    if (filter === category) filterProjects(false);
    else selectCategory(filter);
  }
  for (const link of document.querySelectorAll("#all-projects, #stack-projects")) {
    link.addEventListener("click", () => searchProjects());
  }
  document.querySelector("#tool-detail").addEventListener("click", event => {
    const technology = event.target.closest("a[data-technology]");
    if (technology) searchProjects(technology.dataset.technology);
  });
  reset.addEventListener("click", () => {
    searchProjects();
    search.focus();
  });

  filterProjects(false);
  return {
    snapshot,
    restore(state) {
      if (animations.size) stopAnimations();
      if (state && (state.category !== category || state.query !== search.value)) {
        searchProjects(state.query, state.category);
      }
      return results;
    },
    show(state) {
      // Al volver de una ficha, las tarjetas ya deben estar en su sitio.
      if (catalog.childElementCount < (state?.count || 1)) appendBatch(state?.count, !state);
    }
  };
})();
