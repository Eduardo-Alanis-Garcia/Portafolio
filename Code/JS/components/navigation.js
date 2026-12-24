(() => {
  const root = document.documentElement;
  const sidebar = document.querySelector(".sidebar");
  const links = Array.from(document.querySelectorAll("#navigation a"));
  const pages = Array.from(document.querySelectorAll(".page"));
  const projectPage = document.querySelector("#project-detail");
  const collapse = document.querySelector("#collapse");
  const menu = document.querySelector("#drawer");
  const openMenu = document.querySelector("#open-menu");
  const phone = matchMedia("(max-width: 800px)");
  const narrow = matchMedia("(max-width: 1050px)");
  const theme = document.querySelector("#theme");
  const shortcuts = document.querySelector("#shortcuts");
  let useShortcuts = preferences.read("shortcuts") !== "false";
  const homeTitle = document.title;
  const description = document.querySelector('meta[name="description"]');
  const homeDescription = description.content;
  let originCard;

  function updateTheme() {
    const dark = root.dataset.theme !== "light";
    theme.setAttribute("aria-checked", String(dark));
    theme.querySelector("use").setAttribute("href", dark ? "#moon" : "#sun");
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue("--bg").trim();
  }

  function setCompact(compact) {
    root.toggleAttribute("data-compact", compact);
    collapse.setAttribute("aria-expanded", String(!compact));
    collapse.setAttribute("aria-label", compact ? "Expandir barra lateral" : "Contraer barra lateral");
  }

  function updateShortcuts() {
    shortcuts.setAttribute("aria-pressed", String(useShortcuts));
    shortcuts.title = (useShortcuts ? "Desactivar" : "Activar") + " atajos de teclado (1–5)";
    for (const link of links) {
      if (useShortcuts && !phone.matches) link.setAttribute("aria-keyshortcuts", link.querySelector("kbd").textContent);
      else link.removeAttribute("aria-keyshortcuts");
    }
  }

  function adaptSidebar() {
    if (menu.open) menu.close();
    const holder = phone.matches ? menu : document.querySelector("#sidebar-slot");
    holder.append(sidebar);
    setCompact(narrow.matches || preferences.read("compact") === "true");
    updateShortcuts();
  }

  function navigate({ initial = false } = {}) {
    if (location.hash === "#contenido") return;
    const route = projectView.resolve(location.hash, projects);
    if (!route && location.hash.startsWith("#proyectos/")) {
      history.replaceState(null, "", "#proyectos");
    }
    const destination = route ? "#proyectos" : location.hash;
    const current = links.find(link => link.hash === destination) || links[0];
    const section = route ? projectPage : pages.find(page => page.id === current.hash.slice(1));

    document.querySelectorAll("dialog[open]").forEach(dialog => dialog.close());
    for (const link of links) {
      if (link === current) link.setAttribute("aria-current", route ? "location" : "page");
      else link.removeAttribute("aria-current");
    }
    if (route) projectPage.replaceChildren(projectView.detail(route));
    else projectPage.replaceChildren();
    pages.forEach(page => { page.hidden = page !== section; });
    const heading = section.querySelector("h1");
    document.title = section === pages[0] ? homeTitle : heading.textContent.replace(/\.$/, "") + " · " + homeTitle;
    description.content = route?.project.description || homeDescription;

    // Conserva la posición y el foco al volver al listado o al carrusel de origen.
    if (!route && originCard) {
      const { link, top } = originCard;
      originCard = null;
      if (section.contains(link)) {
        link.focus({ preventScroll: true });
        window.scrollTo({ top, behavior: "instant" });
        return;
      }
    }
    if (!initial) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  openMenu.addEventListener("click", () => {
    menu.showModal();
    openMenu.setAttribute("aria-expanded", "true");
    document.querySelector("#close-menu").focus();
  });
  menu.addEventListener("close", () => openMenu.setAttribute("aria-expanded", "false"));
  document.querySelector("#close-menu").addEventListener("click", () => menu.close());
  menu.addEventListener("click", event => {
    if (event.target === menu) menu.close();
  });
  collapse.addEventListener("click", () => {
    const compact = !root.hasAttribute("data-compact");
    setCompact(compact);
    preferences.save("compact", String(compact));
  });
  shortcuts.addEventListener("click", () => {
    useShortcuts = !useShortcuts;
    preferences.save("shortcuts", String(useShortcuts));
    updateShortcuts();
  });
  theme.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    updateTheme();
  });

  for (const link of links) {
    const label = link.querySelector("span").textContent;
    link.setAttribute("aria-label", label);
    link.title = label;
  }
  theme.title = "Modo oscuro";
  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (link.closest(".project")) originCard = { link, top: window.scrollY };
    if (link.hash === "#contenido") {
      event.preventDefault();
      document.querySelector("#contenido").focus();
      return;
    }
    if (link.hash === location.hash) {
      event.preventDefault();
      navigate();
    }
  });
  document.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat || event.defaultPrevented) return;
    if (event.target.matches("input, textarea, select, [contenteditable]") || document.querySelector("dialog[open]")) return;
    links.find(link => link.getAttribute("aria-keyshortcuts") === event.key)?.click();
  });

  window.addEventListener("hashchange", () => navigate());
  phone.addEventListener("change", adaptSidebar);
  narrow.addEventListener("change", adaptSidebar);
  adaptSidebar();
  updateTheme();
  navigate({ initial: true });
})();
