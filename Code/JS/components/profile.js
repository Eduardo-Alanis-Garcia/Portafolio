(() => {
  const timeline = document.querySelector("#timeline");
  const filters = document.querySelector("#timeline-filters");
  const skills = document.querySelector("#skills");

  function timelineContent(item, period, label) {
    return `
      <span class="timeline-content">
        <span class="timeline-meta">
          <span class="timeline-period">${escapeHTML(period)}</span>
          ${label ? `<span>${escapeHTML(label)}</span>` : ""}
        </span>
        <strong>${escapeHTML(item.title)}</strong>
        ${item.institution ? `<span>${escapeHTML(item.institution)}</span>` : ""}
        ${item.description ? `<span>${escapeHTML(item.description)}</span>` : ""}
        ${item.license ? `<span>Cédula profesional: ${escapeHTML(item.license)}</span>` : ""}
      </span>`;
  }

  function milestoneItem(item) {
    const work = item.type === "Experiencia";
    const period = `${item.start} – ${item.end || "Actualidad"}`;
    return `
      <li class="timeline-entry${item.end ? "" : " current"}">
        <span class="timeline-marker">${icon(work ? "briefcase" : "school")}</span>
        ${timelineContent(item, period, work ? "Experiencia profesional" : "Formación académica")}
      </li>`;
  }

  function complementaryTraining() {
    const count = academicActivities.length;
    return `
      <li>
        <details>
          <summary class="timeline-entry">
            <span class="timeline-marker">${icon("layers")}</span>
            <span class="timeline-content">
              <span class="timeline-meta">${count} ${count === 1 ? "actividad" : "actividades"}</span>
              <strong>Formación académica complementaria</strong>
            </span>
            ${icon("chevron")}
          </summary>
          <ol class="timeline-description">
            ${academicActivities.map(item => `<li>${timelineContent(item, item.period, item.location)}</li>`).join("")}
          </ol>
        </details>
      </li>`;
  }

  function renderTimeline(filter) {
    const visible = milestones.filter(item => filter === "Todos" || item.type === filter);
    const showActivities = filter !== "Experiencia" && academicActivities.length > 0;
    timeline.innerHTML = visible.map(milestoneItem).join("") + (showActivities ? complementaryTraining() : "");
    timeline.setAttribute("aria-label", `Trayectoria · ${filter}`);
  }

  function skillCard(group) {
    return `
      <section>
        <h2>${icon(group.icon)} ${group.title}</h2>
        <p>${group.description}</p>
        ${tagList(group.tools)}
      </section>`;
  }

  setupFilters(filters, ["Todos", "Experiencia", "Formación"], renderTimeline);
  renderTimeline("Todos");
  skills.innerHTML = skillGroups.map(skillCard).join("");
})();
