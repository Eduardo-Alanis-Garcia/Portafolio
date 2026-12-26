(() => {
  const timeline = document.querySelector("#timeline");
  const filters = document.querySelector("#timeline-filters");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const step = 170;
  timeline.style.setProperty("--step", `${step}ms`);
  let nextStart = 0;
  let currentFilter;

  // Cada hito empieza al terminar el trazo anterior. Tras una pausa al leer,
  // el siguiente entra en cuanto se hace visible, sin acumular retrasos.
  const observer = new IntersectionObserver(entries => {
    const now = performance.now();
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !target.isConnected || !target.hasAttribute("data-pending")) continue;
      observer.unobserve(target);
      const start = Math.max(now, nextStart);
      target.style.setProperty("--delay", `${start - now}ms`);
      target.removeAttribute("data-pending");
      nextStart = start + step;
    }
  }, { rootMargin: "0px 0px -16px" });

  function finishTimeline() {
    observer.disconnect();
    for (const item of timeline.children) {
      item.removeAttribute("data-pending");
      item.style.removeProperty("--delay");
    }
    // Tab puede alcanzar el resumen cuando su entrada aún está en espera.
    for (const animation of timeline.getAnimations({ subtree: true })) {
      if (["scale", "translate", "opacity"].includes(animation.transitionProperty)) animation.finish();
    }
  }

  reducedMotion.addEventListener("change", finishTimeline);
  timeline.addEventListener("focusin", finishTimeline);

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
    if (filter === currentFilter) return;
    currentFilter = filter;
    observer.disconnect();
    nextStart = 0;
    const visible = milestones.filter(item => filter === "Todos" || item.type === filter);
    const showActivities = filter !== "Experiencia" && academicActivities.length > 0;
    timeline.innerHTML = visible.map(milestoneItem).join("") + (showActivities ? complementaryTraining() : "");
    timeline.setAttribute("aria-label", `Trayectoria · ${filter}`);
    if (reducedMotion.matches || !document.documentElement.hasAttribute("data-motion")) return;
    for (const item of timeline.children) {
      item.setAttribute("data-pending", "");
      observer.observe(item);
    }
  }

  setupFilters(filters, ["Todos", "Experiencia", "Formación"], renderTimeline);
  renderTimeline("Todos");
})();
