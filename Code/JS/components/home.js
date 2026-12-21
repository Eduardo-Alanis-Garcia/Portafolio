(() => {
  const clock = document.querySelector("#local-time");
  const zone = "America/Mexico_City";
  const formatter = new Intl.DateTimeFormat("es-MX", {
    timeZone: zone, hourCycle: "h23", hour: "2-digit", minute: "2-digit", second: "2-digit"
  });
  function updateClock() {
    if (document.hidden || clock.closest(".page").hidden) return;
    clock.textContent = formatter.format(new Date());
  }
  updateClock();
  setInterval(updateClock, 1000);
  window.addEventListener("hashchange", updateClock);
  document.addEventListener("visibilitychange", updateClock);
  document.querySelector("#year").textContent = new Date().getFullYear();

  const terrain = document.querySelector(".terrain");
  const model = terrain.querySelector(".model");
  const motion = matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)");
  terrain.addEventListener("pointermove", event => {
    if (!motion.matches) return;
    const bounds = terrain.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    model.style.transform = `perspective(800px) rotateX(${-y * 14}deg) rotateY(${x * 14}deg) translateY(-4px)`;
  });
  terrain.addEventListener("pointerleave", () => { model.style.transform = ""; });
})();
