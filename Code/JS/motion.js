// Conecta Scroll Craft con la navegación por secciones. El motor se monta solo en la sección visible
// y se detiene cuando ya no hay nada que animar. Sin él, o con movimiento reducido, todo el contenido
// queda visible y en su sitio porque los estados iniciales dependen de data-motion.
const motion = (() => {
  const root = document.documentElement;
  const available = typeof ScrollCraft !== "undefined" && !ScrollCraft.reduce;
  let section = null;
  let scene = null;
  if (available) root.dataset.motion = "";

  function stop() {
    scene?.destroy();
    scene = null;
  }

  // Al terminar su entrada, el elemento recupera sus propias transiciones y retrasos.
  function settle(group) {
    for (const element of [group, ...group.children]) {
      element.classList.remove("sc-in");
      element.style.removeProperty("transition-delay");
    }
    group.removeAttribute("data-sc-in");
    group.removeAttribute("data-sc-stagger");
  }

  // data-sc-when limita un acto a las pantallas donde hay espacio para fijarlo.
  function prepareActs() {
    for (const act of section.querySelectorAll("[data-sc-when]")) {
      act.dataset.scDevice ??= act.dataset.scAct;
      const rail = act.querySelector("[data-sc-pan]");
      if (!matchMedia(act.dataset.scWhen).matches) {
        act.removeAttribute("data-sc-act");
        act.classList.remove("sc-act--pinned");
        act.removeAttribute("style");
        rail?.removeAttribute("style");
        continue;
      }
      act.dataset.scAct = act.dataset.scDevice;
      // Un píxel de desplazamiento vertical equivale a uno horizontal en cualquier pantalla.
      if (rail) act.dataset.scSpan = (1 + Math.max(0, rail.scrollWidth - innerWidth) / innerHeight).toFixed(3);
    }
  }

  function mount() {
    stop();
    prepareActs();
    if (section.querySelector("[data-sc-act], [data-sc-in]")) scene = ScrollCraft.mount(section);
    fitAbout();
  }

  // «Sobre mí» cierra Inicio. Cada bloque completa su entrada al asomar
  // su borde inferior, sin esperar a que atraviese toda la pantalla.
  function fitAbout() {
    if (!scene || section.id !== "inicio") return;
    for (const { el, height } of scene.acts) {
      if (!height || !el.closest(".about")) continue;
      el.style.setProperty("--about-range", (innerHeight + height) / height);
    }
  }

  function enter(next) {
    if (!available) return;
    // Lo que ya se mostró no vuelve a animarse al regresar.
    document.querySelectorAll("[data-sc-in].sc-in").forEach(settle);
    section = next;
    mount();
  }

  // El motor espera a que cada grupo entre un poco en pantalla. Al abrir una sección, lo que ya asoma
  // aparece sin esperar y lo que quedó más arriba se da por visto.
  function revealVisible() {
    const groups = [...section.querySelectorAll("[data-sc-in]:not(.sc-in)")]
      .map(group => ({ group, bounds: group.getBoundingClientRect() }))
      .filter(({ bounds }) => bounds.height && bounds.top < innerHeight);
    for (const { group, bounds } of groups) {
      if (bounds.bottom <= 0) {
        settle(group);
        continue;
      }
      group.classList.add("sc-in");
      if (!group.hasAttribute("data-sc-stagger")) continue;
      [...group.children].forEach((child, index) => {
        child.style.transitionDelay = `${index * group.dataset.scStagger}ms`;
        child.classList.add("sc-in");
      });
    }
  }

  // Incorpora el contenido añadido después de abrir la sección, sin cortar las entradas en curso.
  function refresh() {
    if (!section || section.hidden) return;
    mount();
    revealVisible();
  }

  if (available) {
    const home = document.querySelector("#inicio");
    const resizeHome = () => {
      if (section !== home) return;
      scene?.layout();
      fitAbout();
    };
    new ResizeObserver(resizeHome).observe(home);
    // La entrada mueve «Sobre mí» sin cambiar su tamaño. Medir de nuevo en su posición final.
    const afterEntrance = event => {
      if (event.target === home) resizeHome();
    };
    home.addEventListener("animationend", afterEntrance);
    home.addEventListener("animationcancel", afterEntrance);
    window.addEventListener("resize", resizeHome);
    const finish = event => {
      const group = event.target.closest?.("[data-sc-in].sc-in");
      if (!group || group.getAnimations({ subtree: true }).length) return;
      settle(group);
      if (scene && !scene.acts.length && !section.querySelector("[data-sc-in]")) stop();
    };
    document.addEventListener("transitionend", finish);
    const queries = new Set([...document.querySelectorAll("[data-sc-when]")].map(act => act.dataset.scWhen));
    for (const query of queries) matchMedia(query).addEventListener("change", refresh);
  }

  return {
    enter, refresh,
    // Aplica la posición actual sin esperar al siguiente evento de desplazamiento.
    sync() {
      if (!available) return;
      scene?.read();
      revealVisible();
    },
    pinned: act => available && act.hasAttribute("data-sc-act")
  };
})();
