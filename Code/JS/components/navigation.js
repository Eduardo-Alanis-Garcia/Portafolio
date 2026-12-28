(() => {
  const root = document.documentElement;
  const links = [...document.querySelectorAll(".site-header a")];
  const pages = [...document.querySelectorAll(".page")];
  const home = document.querySelector("#inicio");
  const catalog = document.querySelector("#proyectos");
  const detail = document.querySelector("#project-detail");
  const theme = document.querySelector("#theme");
  const indicator = document.createElement("span");
  indicator.className = "nav-indicator";
  indicator.setAttribute("aria-hidden", "true");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const easing = getComputedStyle(root).getPropertyValue("--ease").trim();
  const slides = setupProjectSlides(detail, reducedMotion);
  const homeTitle = document.title;
  const description = document.querySelector('meta[name="description"]');
  const homeDescription = description.content;
  let useShortcuts = preferences.read("shortcuts") !== "false";
  let currentProject;
  let transition;
  let revealFeatured;
  history.scrollRestoration = "manual";

  // La línea pertenece al enlace activo y se ajusta con él al cambiar el ancho o la fuente.
  function moveIndicator(link, animate) {
    if (link === links[0] || link === indicator.parentElement) return;
    const from = indicator.getBoundingClientRect();
    indicator.getAnimations().forEach(animation => animation.cancel());
    link.append(indicator);
    if (!animate) return;

    const to = indicator.getBoundingClientRect();
    // Si los enlaces ocupan filas distintas, evita cruzar el texto con la línea.
    const slide = from.width && Math.abs(from.top - to.top) < 1;
    const dx = slide ? from.left - to.left + (from.width - to.width) / 2 : 0;
    const scale = slide ? from.width / to.width : 0;
    indicator.animate([
      { transform: `translateX(${dx}px) scaleX(${scale})` },
      { transform: "none" }
    ], { duration: slide ? 280 : 180, easing });
  }

  function updateTheme() {
    const dark = root.dataset.theme !== "light";
    theme.setAttribute("aria-checked", String(dark));
    theme.title = dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue("--bg").trim();
  }

  function toggleTheme() {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    updateTheme();
  }

  function startTransition(update) {
    const change = document.startViewTransition(update);
    // Otra pulsación puede interrumpir la captura del tema o de una ficha.
    change.ready.catch(error => {
      if (error.name !== "AbortError") throw error;
    });
    return change;
  }

  function updateShortcuts() {
    links.forEach((link, index) => {
      if (useShortcuts) link.setAttribute("aria-keyshortcuts", String(index + 1));
      else link.removeAttribute("aria-keyshortcuts");
    });
    document.querySelector("#navigation-help").textContent =
      `Atajos numéricos ${useShortcuts ? "activados" : "desactivados"}. Usa Control, Alt y K para cambiarlos.`;
  }

  function cardLink(section, hash) {
    return [...section.querySelectorAll(".project-title a")].find(link => link.hash === hash);
  }

  function detailImage() {
    return detail.querySelector(".project-image");
  }

  // Aprovecha la miniatura ya descargada durante la carga de la imagen grande.
  function keepPreview(source) {
    const image = detail.querySelector(".project-image img");
    if (!source?.currentSrc || !image || image.complete) return;
    image.style.backgroundImage = `url("${source.currentSrc}")`;
    image.addEventListener("load", () => image.style.removeProperty("background-image"), { once: true });
  }

  function navigate(initial = false, step = "") {
    if (transition) {
      transition.skipTransition();
      transition = null;
    }
    const hash = location.hash;
    const origin = history.state;
    const results = projectCatalog.restore(origin?.catalog);
    const items = origin?.catalog ? results : projects;
    const route = projectView.resolve(hash, items, origin?.section);
    if (!route && hash.startsWith("#proyectos/")) history.replaceState(null, "", "#proyectos");

    const destination = route ? "#proyectos" : location.hash;
    const current = links.find(link => link.hash === destination) || links[0];
    const section = route ? detail : document.getElementById(current.hash.slice(1));
    const returning = !route && origin?.section === current.hash;
    const previous = pages.find(page => !page.hidden);
    const source = route && previous !== detail
      ? cardLink(previous, hash)?.closest(".project").querySelector(".cover img") : null;
    const reverse = returning && origin.card && currentProject === origin.card;
    const outgoing = source || (reverse && detailImage());
    const animate = !initial && !reducedMotion.matches;
    const slide = animate && route && previous === detail && currentProject !== hash;
    // Al usar Atrás o Adelante no hay un enlace pulsado que indique el sentido.
    if (slide && !step) step = detail.querySelector('.project-step[rel="prev"]')?.hash === hash ? "prev" : "next";

    function render() {
      // En la primera visita desde otra sección, el ascenso ya lo hace la página.
      if (initial && section !== home) home.dataset.intro = "fade";
      else if (previous === home && section !== home) home.removeAttribute("data-intro");
      delete root.dataset.loading;
      document.querySelectorAll("dialog[open]").forEach(dialog => dialog.close());
      for (const link of links) {
        if (link === current) link.setAttribute("aria-current", route ? "location" : "page");
        else link.removeAttribute("aria-current");
      }
      moveIndicator(current, animate);
      currentProject = route ? hash : null;
      slides.show(route, items, slide ? step : "");
      if (route && !route.project.cover) keepPreview(source);
      for (const page of pages) page.hidden = page !== section;
      if (section === home) {
        revealFeatured ??= setupProjectCarousel(projects);
        if (returning && origin.card) revealFeatured?.(origin.card);
      }
      if (section === catalog) projectCatalog.show(origin?.catalog);
      const toolRestored = returning && origin.tool && toolStack.restore(origin.tool);
      motion.enter(section);

      const heading = section.querySelector("h1");
      document.title = section === home ? homeTitle : heading.textContent.replace(/\.$/, "") + " · " + homeTitle;
      description.content = route?.project.description || homeDescription;
      const card = returning && origin.card && cardLink(section, origin.card);
      if (card) card.focus({ preventScroll: true });
      else if (!initial && !toolRestored) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
      window.scrollTo({ top: returning ? origin.top : 0, behavior: "instant" });
      motion.sync();
      return route ? detailImage() : card && card.closest(".project").querySelector(".cover img");
    }

    previous.classList.remove("fade", "section-enter");
    if (!animate || !outgoing || !document.startViewTransition) {
      if (animate && previous !== section) {
        const involvesDetail = previous === detail || section === detail;
        section.classList.add(involvesDetail ? "fade" : "section-enter");
      }
      render();
      return;
    }

    outgoing.style.viewTransitionName = "project-image";
    let incoming;
    const change = startTransition(() => {
      if (transition !== change) return;
      incoming = render();
      if (incoming) {
        incoming.style.viewTransitionName = "project-image";
        if (route) incoming.dataset.fromCard = "";
      }
    });
    transition = change;
    change.finished.then(() => {
      outgoing.style.removeProperty("view-transition-name");
      if (incoming) incoming.style.removeProperty("view-transition-name");
      if (transition === change) transition = null;
    });
  }

  document.addEventListener("animationend", event => {
    if (event.target.matches(".page")) event.target.classList.remove("fade", "section-enter");
  });
  reducedMotion.addEventListener("change", () => {
    if (!home.hidden) home.removeAttribute("data-intro");
    if (!reducedMotion.matches) return;
    indicator.getAnimations().forEach(animation => animation.cancel());
    pages.forEach(page => page.classList.remove("fade", "section-enter"));
  });
  theme.addEventListener("click", () => {
    if (reducedMotion.matches || !document.startViewTransition) toggleTheme();
    else startTransition(toggleTheme);
  });
  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.hash === "#contenido") {
      document.querySelector("#contenido").focus();
      return;
    }

    // Cada entrada conserva su listado, incluso al recorrer varias fichas y usar Atrás.
    let state = null;
    const card = link.closest(".project") ? link.hash : null;
    if (link.matches(".stack-example")) {
      state = { section: "#stack", top: window.scrollY, tool: toolStack.snapshot(link.hash) };
      history.replaceState(state, "");
    } else if (card || !catalog.hidden) {
      const origin = catalog.hidden
        ? { section: "#inicio", top: window.scrollY, card }
        : projectCatalog.snapshot(card);
      history.replaceState(origin, "");
      if (card) state = origin;
    } else if (!detail.hidden) {
      const origin = history.state;
      // La cabecera permite ir a Herramientas sin reabrir el diálogo del ejemplo.
      const back = link.hash === origin?.section && (!origin.tool || link.matches(".project-back"));
      if (link.rel === "prev" || link.rel === "next" || back) state = origin;
    }
    if (link.hash !== location.hash) history.pushState(state, "", link.hash);
    else history.replaceState(state, "");
    navigate(false, link.rel);
  });

  document.addEventListener("keydown", event => {
    if (event.metaKey || event.shiftKey || event.repeat || event.defaultPrevented || event.isComposing) return;
    if (event.target.matches("input, textarea, select, [contenteditable]") || document.querySelector("dialog[open]")) return;
    if (event.ctrlKey && event.altKey && event.code === "KeyK") {
      event.preventDefault();
      useShortcuts = !useShortcuts;
      preferences.save("shortcuts", String(useShortcuts));
      updateShortcuts();
    } else if (!event.altKey && !event.ctrlKey) {
      const matchesShortcut = link => link.getAttribute("aria-keyshortcuts") === event.key;
      if (!detail.hidden && !document.fullscreenElement) {
        if (event.key.startsWith("Arrow") && event.target.matches("video")) return;
        const action = [...detail.querySelectorAll(".project-nav a")].find(matchesShortcut);
        if (action) {
          event.preventDefault();
          action.click();
          return;
        }
      }
      links.find(matchesShortcut)?.click();
    }
  });

  window.addEventListener("popstate", () => navigate());
  updateTheme();
  updateShortcuts();
  navigate(true);
})();
