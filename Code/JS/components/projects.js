(() => {
  const catalog = document.querySelector("#catalog");
  const search = document.querySelector("#search-projects");
  const resultCount = document.querySelector("#result-count");
  const reset = document.querySelector("#reset-search");
  const dialog = document.querySelector("#project-detail");
  const body = document.querySelector("#project-body");
  const categories = [...new Set(projects.map(project => project.category))];
  const all = categories.includes("Todos") ? "Todos los proyectos" : "Todos";
  let category = all;

  function showDetails(project) {
    const content = projectView.detail(project);
    content.querySelector("h2").id = "detail-title";
    body.replaceChildren(content);
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function filterProjects() {
    const visible = projects.filter(project =>
      (category === all || project.category === category) && matchesProject(project, search.value)
    );

    catalog.replaceChildren(...visible.map(project => projectView.card(project, false, showDetails)));
    if (!projects.length) {
      resultCount.textContent = "Todavía no hay proyectos publicados.";
      return;
    }
    resultCount.textContent = visible.length
      ? `${visible.length} de ${projects.length} proyectos`
      : "No hay proyectos que coincidan. Prueba otra búsqueda o cambia el filtro.";
    reset.hidden = visible.length > 0;
  }

  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (!dialog.open) body.querySelector("video")?.pause();
  });
  const resetCategory = setupFilters(document.querySelector("#categories"), [all, ...categories], label => {
    category = label;
    filterProjects();
  });
  search.addEventListener("input", filterProjects);
  function searchProjects(query = "") {
    search.value = query;
    resetCategory();
  }
  for (const link of document.querySelectorAll("#all-projects, #stack-projects")) {
    link.addEventListener("click", () => searchProjects());
  }
  document.querySelector("#tool-detail").addEventListener("click", event => {
    const technology = event.target.closest("a[data-technology]");
    if (technology) {
      searchProjects(technology.dataset.technology);
      return;
    }
    const button = event.target.closest("button[data-project]");
    if (!button) return;
    const project = projects.find(item => item.id === button.dataset.project);
    if (project) showDetails(project);
  });
  reset.addEventListener("click", () => {
    searchProjects();
    search.focus();
  });

  setupProjectCarousel(projects, showDetails);
  filterProjects();
})();
