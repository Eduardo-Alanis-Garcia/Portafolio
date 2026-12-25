const projectCatalog = (() => {
  const page = document.querySelector("#proyectos");
  const catalog = document.querySelector("#catalog");
  const search = document.querySelector("#search-projects");
  const resultCount = document.querySelector("#result-count");
  const reset = document.querySelector("#reset-search");
  const categories = [...new Set(projects.map(project => project.category))];
  const all = categories.includes("Todos") ? "Todos los proyectos" : "Todos";
  let category = all;
  let results = projects;
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting && entry.target === catalog.lastElementChild)) {
      appendBatch();
    }
  });

  function appendBatch(minimum = 0, animate = true) {
    const start = catalog.childElementCount;
    if (page.hidden || start >= results.length) return;
    const columns = catalog.clientWidth > 635 ? 2 : 1;
    const batch = start ? columns : columns * 2;
    const end = Math.max(start + batch, minimum);
    observer.disconnect();
    const cards = results.slice(start, end).map(project => projectView.card(project, false));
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

  function filterProjects(animate) {
    observer.disconnect();
    catalog.replaceChildren();
    results = projects.filter(project =>
      (category === all || project.category === category) && matchesProject(project, search.value)
    );
    resultCount.textContent = !projects.length ? "Todavía no hay proyectos publicados."
      : results.length ? `${results.length} de ${projects.length} proyectos`
      : "No hay proyectos que coincidan. Prueba otra búsqueda o cambia el filtro.";
    reset.hidden = !projects.length || results.length > 0;
    appendBatch(0, animate);
    // Adelante debe recuperar el filtro actual aunque no se haya abierto otra ficha.
    if (!page.hidden && location.hash === "#proyectos") history.replaceState(snapshot(), "");
  }

  const selectCategory = setupFilters(document.querySelector("#categories"), [all, ...categories], label => {
    category = label;
    filterProjects(true);
  });
  // Al escribir, los resultados cambian en cada tecla y animarlos distraería.
  search.addEventListener("input", () => filterProjects(false));

  function searchProjects(query = "", filter = all) {
    search.value = query;
    selectCategory(filter);
  }
  for (const link of document.querySelectorAll("#all-projects, #featured-end, #stack-projects")) {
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
