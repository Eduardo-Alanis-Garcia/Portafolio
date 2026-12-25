// Las coordenadas se expresan como fracciones del tamaño inicial de la imagen.
// El punto bajo el cursor o entre los dedos sigue al gesto incluso al cambiar de escala.
function zoomView(view, rect, start, end, factor) {
  const scale = Math.max(1, Math.min(5, view.scale * factor));
  if (scale === 1) return { scale, x: 0, y: 0 };
  const limit = (scale - 1) / 2;
  function move(offset, from, to, edge, size) {
    const anchor = (from - edge) / size - .5;
    const pan = (to - from) * view.scale / size;
    const next = offset + pan + anchor * (view.scale - scale);
    return Math.max(-limit, Math.min(limit, next));
  }
  return {
    scale,
    x: move(view.x, start.x, end.x, rect.left, rect.width),
    y: move(view.y, start.y, end.y, rect.top, rect.height)
  };
}

function setupLightboxZoom(dialog) {
  const pointers = new Map();
  let frame, view, dragged;

  function update(start, end, factor) {
    const rect = frame.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    view = zoomView(view, rect, start, end, factor);
    const { x, y, scale } = view;
    frame.style.transform = scale === 1 ? "" : `translate(${100 * x}%, ${100 * y}%) scale(${scale})`;
    dialog.classList.toggle("zoomed", scale > 1);
  }

  dialog.addEventListener("wheel", event => {
    event.preventDefault();
    if (!event.deltaY || event.target.closest("button")) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? dialog.clientHeight : 1;
    update(event, event, Math.exp(-event.deltaY * unit * .002));
  }, { passive: false });

  function gesture() {
    const [a, b] = pointers.values();
    if (!b) return { x: a.x, y: a.y, distance: 1 };
    return {
      x: (a.x + b.x) / 2, y: (a.y + b.y) / 2,
      distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
    };
  }

  dialog.addEventListener("pointerdown", event => {
    if (event.button !== 0 || event.target.closest("button") || pointers.size === 2) return;
    dragged = pointers.size > 0;
    pointers.set(event.pointerId, event);
    event.target.setPointerCapture(event.pointerId);
  });
  dialog.addEventListener("pointermove", event => {
    if (!pointers.has(event.pointerId)) return;
    const start = gesture();
    pointers.set(event.pointerId, event);
    if (pointers.size === 1 && view.scale === 1) return;
    const end = gesture();
    dragged = true;
    update(start, end, end.distance / start.distance);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    dialog.addEventListener(type, event => pointers.delete(event.pointerId));
  }
  dialog.addEventListener("click", event => {
    if (event.target === dialog && !dragged) dialog.close();
  });

  return function resetZoom() {
    // En las publicaciones se amplía la página recortada junto con su imagen.
    frame = dialog.querySelector(":scope > :not(button)");
    frame.style.removeProperty("transform");
    dialog.classList.remove("zoomed");
    pointers.clear();
    dragged = false;
    view = { scale: 1, x: 0, y: 0 };
  };
}

function setupLightbox(content, preview, label) {
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", label);
  dialog.innerHTML = `
    <button type="button" aria-label="Cerrar imagen" autofocus>${icon("close")}</button>
    <img alt="" draggable="false">`;
  content.append(dialog);

  const image = dialog.querySelector("img");
  image.alt = preview.alt;
  const resetZoom = setupLightboxZoom(dialog);

  function openLightbox() {
    resetZoom();
    // La vista previa sigue visible mientras se descarga la imagen original.
    if (!image.src) {
      image.src = preview.currentSrc || preview.src;
      const source = preview.dataset.full || preview.src;
      if (image.src !== source) {
        const original = new Image();
        original.addEventListener("load", () => image.src = original.src);
        original.src = source;
      }
    }

    const top = window.scrollY;
    dialog.classList.toggle("has-scrollbar", window.innerWidth > document.documentElement.clientWidth);
    dialog.addEventListener("close", () => {
      if (window.scrollY !== top && !dialog.open && dialog.isConnected && !dialog.closest("[hidden]")) {
        window.scrollTo({ top, behavior: "instant" });
      }
    }, { once: true });
    dialog.showModal();
  }

  for (const button of content.querySelectorAll('[aria-haspopup="dialog"]')) {
    button.addEventListener("click", openLightbox);
  }
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  return image;
}
