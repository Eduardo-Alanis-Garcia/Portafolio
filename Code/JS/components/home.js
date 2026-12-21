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

  const hero = document.querySelector(".hero");
  const canvas = hero.querySelector(".hero-grid");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const step = 26;
  const radius = step * 5;
  const target = { x: 0, y: 0, strength: 0 };
  let x = 0, y = 0, strength = 0;
  let frame = 0, previousTime = 0;
  let ink, accent;

  function draw(left, top, right, bottom) {
    ctx.clearRect(left, top, right - left, bottom - top);
    for (let row = top + step / 2; row < bottom; row += step) {
      for (let col = left + step / 2; col < right; col += step) {
        const dx = col - x, dy = row - y;
        const proximity = strength ? Math.max(0, 1 - Math.hypot(dx, dy) / radius) : 0;
        const weight = strength * proximity ** 2;
        const offset = .34 * weight;
        ctx.beginPath();
        ctx.arc(col + dx * offset, row + dy * offset, 1.25 + 1.6 * weight, 0, 2 * Math.PI);
        ctx.fillStyle = ink;
        ctx.globalAlpha = .12 + .28 * weight;
        ctx.fill();
        if (weight) {
          ctx.fillStyle = accent;
          ctx.globalAlpha = .6 * weight ** 2;
          ctx.fill();
        }
      }
    }
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = previousTime = 0;
    strength = target.strength = 0;
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.scale(scale, scale);
    const style = getComputedStyle(canvas);
    ink = style.color;
    accent = style.getPropertyValue("--accent").trim();
    draw(0, 0, width, height);
  }

  function animate(time) {
    const elapsed = previousTime ? time - previousTime : 16;
    const follow = 1 - Math.exp(-elapsed / 65);
    const oldX = x, oldY = y;
    x += (target.x - x) * follow;
    y += (target.y - y) * follow;
    strength += (target.strength - strength) * (1 - Math.exp(-elapsed / 95));
    const settled = Math.abs(target.strength - strength) < .005 &&
      (!target.strength || Math.hypot(target.x - x, target.y - y) < .1);
    if (settled) strength = target.strength;

    // Redibujar solo las celdas que ocupan el foco anterior y el actual.
    draw(
      Math.floor((Math.min(oldX, x) - radius) / step) * step,
      Math.floor((Math.min(oldY, y) - radius) / step) * step,
      Math.ceil((Math.max(oldX, x) + radius) / step) * step,
      Math.ceil((Math.max(oldY, y) + radius) / step) * step
    );
    previousTime = settled ? 0 : time;
    frame = settled ? 0 : requestAnimationFrame(animate);
  }

  function track(event) {
    if (reducedMotion.matches || !event.isPrimary) return;
    const bounds = canvas.getBoundingClientRect();
    target.x = event.clientX - bounds.left;
    target.y = event.clientY - bounds.top;
    target.strength = 1;
    if (!strength) {
      x = target.x;
      y = target.y;
      if (event.pointerType === "touch") strength = .7;
    }
    if (!frame) frame = requestAnimationFrame(animate);
  }

  function release() {
    target.strength = 0;
    if (strength && !frame) frame = requestAnimationFrame(animate);
  }

  hero.addEventListener("pointermove", track);
  hero.addEventListener("pointerdown", track);
  hero.addEventListener("pointerleave", release);
  hero.addEventListener("pointercancel", release);
  window.addEventListener("blur", release);
  reducedMotion.addEventListener("change", reset);
  new ResizeObserver(reset).observe(canvas);
  new MutationObserver(reset).observe(document.documentElement, { attributeFilter: ["data-theme"] });
})();
