(() => {
  const skills = document.querySelector("#skills");
  const filters = document.querySelector("#stack-filters");
  const dialog = document.querySelector("#tool-detail");
  const heading = dialog.querySelector(".tool-heading");
  const body = document.querySelector("#tool-body");
  const all = "Todas";
  const labels = [all, ...skillGroups.map(group => group.label)];
  const tools = new Map(skillGroups.flatMap(group => group.tools.map(tool => [tool.name, tool])));

  function projectsFor(tool) {
    return projects.filter(project => project.technologies.includes(tool.projectTag || tool.name));
  }

  function mark(tool) {
    return `<img class="tool-logo" src="assets/stack/${escapeHTML(tool.logo)}" alt=""
      width="40" height="40" loading="lazy" decoding="async">`;
  }

  function toolLabel(tool) {
    return `${mark(tool)}
      <span class="tool-label"><strong>${escapeHTML(tool.name)}</strong>${escapeHTML(tool.role)}</span>`;
  }

  function card(tool) {
    const count = tool.libraries ? projectsFor(tool).length : 0;
    return `
      <button class="tool-card" type="button" data-tool="${escapeHTML(tool.name)}" aria-haspopup="dialog">
        ${toolLabel(tool)}
        ${icon("plus")}
        ${tool.libraries ? `<span class="tool-count">${tool.libraries.length} librerías · ${count} proyectos</span>` : ""}
      </button>`;
  }

  function area(group) {
    return `
      <section class="stack-area" aria-labelledby="stack-${group.icon}">
        <h2 id="stack-${group.icon}">${icon(group.icon)} ${escapeHTML(group.title)}</h2>
        <div class="tool-grid${group.featured ? " languages" : ""}" data-sc-in data-sc-stagger="${group.featured ? 80 : 45}">${group.tools.map(card).join("")}</div>
      </section>`;
  }

  function projectRow(project) {
    const preview = projectView.thumbnail(project);
    return `
      <a class="stack-example" href="${escapeHTML(projectView.href(project))}">
        ${preview ? `<img src="${escapeHTML(preview)}" alt="" width="64" height="44" loading="lazy">` : ""}
        <span class="tool-label">
          <strong>${escapeHTML(project.title)}</strong>
          ${escapeHTML(project.technologies.join(" · "))}
        </span>
        ${icon("arrow")}
      </a>`;
  }

  function examples(tool) {
    const matches = projectsFor(tool);
    if (!matches.length) return "";
    const preferred = (tool.examples || []).map(id => matches.find(project => project.id === id)).filter(Boolean);
    const selection = [...new Set([...preferred, ...matches])].slice(0, 3);
    return `
      <section class="tool-projects">
        <div class="tool-projects-heading">
          <h3>Proyectos con ${escapeHTML(tool.name)}</h3>
          ${tool.libraries || matches.length > selection.length ? `
            <a href="#proyectos" data-technology="${escapeHTML(tool.projectTag || tool.name)}">
              Ver los ${matches.length} ${icon("arrow")}
            </a>` : ""}
        </div>
        ${selection.map(projectRow).join("")}
      </section>`;
  }

  function connections(tool) {
    if (!tool.libraries) return `
      <section class="related-tools">
        <h3>Herramientas relacionadas</h3>
        ${tagList(tool.related)}
      </section>`;
    return `
      <section>
        <h3>Librerías y frameworks</h3>
        <div class="library-grid">
          ${tool.libraries.map(name => `
            <button type="button" data-tool="${escapeHTML(name)}">
              ${toolLabel(tools.get(name))}
              ${icon("plus")}
            </button>`).join("")}
        </div>
      </section>`;
  }

  function showTool(tool, parent, returnTo) {
    heading.innerHTML = `${mark(tool)}<h2 id="tool-title" tabindex="-1">${escapeHTML(tool.name)}</h2>`;
    body.innerHTML = `
      ${parent ? `<button type="button" class="tool-back" data-back="${escapeHTML(parent)}">
        ${icon("chevron")} Volver a ${escapeHTML(parent)}
      </button>` : ""}
      <p>${escapeHTML(tool.description)}</p>
      ${connections(tool)}
      ${examples(tool)}`;
    dialog.scrollTop = 0;
    if (!dialog.open) dialog.showModal();
    else if (returnTo) body.querySelector(`[data-tool="${CSS.escape(returnTo)}"]`).focus();
    else heading.querySelector("h2").focus({ preventScroll: true });
  }

  skills.innerHTML = skillGroups.map(area).join("");
  motion.refresh();
  setupFilters(filters, labels, label => {
    skillGroups.forEach((group, index) => {
      skills.children[index].hidden = label !== all && group.label !== label;
    });
  });
  Array.from(filters.children).forEach((button, index) => {
    const count = index === 0 ? tools.size : skillGroups[index - 1].tools.length;
    button.setAttribute("aria-controls", "skills");
    button.setAttribute("aria-label", `${labels[index]}, ${count} herramientas`);
    button.insertAdjacentHTML("beforeend", `<span>${count}</span>`);
  });

  skills.addEventListener("click", event => {
    const button = event.target.closest("[data-tool]");
    if (button) showTool(tools.get(button.dataset.tool));
  });
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
    const button = event.target.closest("[data-tool], [data-back]");
    if (!button) return;
    const { tool, back } = button.dataset;
    const current = heading.querySelector("h2").textContent;
    if (back) showTool(tools.get(back), null, current);
    else showTool(tools.get(tool), current);
  });
})();
