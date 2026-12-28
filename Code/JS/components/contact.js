(() => {
  const form = document.querySelector("#message-form");
  const recipient = document.querySelector("#recipient");
  const feedback = document.querySelector("#notice");
  const download = document.querySelector("footer [download]");
  const arrow = download.querySelector(".download-arrow");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const phone = contact.phone.replace(/\D/g, "");
  const profiles = [
    { name: "GitHub", symbol: "github", url: contact.github },
    { name: "LinkedIn", symbol: "linkedin", url: contact.linkedin }
  ];
  const gmail = {
    symbol: "mail",
    url: createGmailLink(contact.email),
    title: "Redactar en Gmail (se abre en una pestaña nueva)"
  };
  let timeout;

  function renderLinks(container, channels) {
    for (const { name, symbol, url, title = name } of channels) {
      const link = document.createElement("a");
      if (typeof url === "function") {
        // El saludo puede cambiar mientras la página sigue abierta.
        const refresh = () => { link.href = url(); };
        refresh();
        link.addEventListener("click", refresh);
        link.addEventListener("auxclick", refresh);
        link.addEventListener("contextmenu", refresh);
      } else {
        link.href = url;
      }
      if (link.protocol === "https:") {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      link.setAttribute("aria-label", name);
      link.title = title;
      link.innerHTML = `${icon(symbol)}<span>${escapeHTML(name)}</span>${icon("external")}`;
      container.append(link);
    }
  }

  function clearFeedback() {
    clearTimeout(timeout);
    feedback.textContent = "";
    document.querySelector("[data-copy].copied")?.classList.remove("copied");
  }

  async function copyText(text, success, button) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // En algunos navegadores file: y HTTP no tienen acceso al portapapeles.
      clearFeedback();
      window.prompt("Selecciona y copia el texto", text);
      return;
    }
    clearFeedback();
    button?.classList.add("copied");
    feedback.textContent = success;
    timeout = setTimeout(clearFeedback, 2800);
  }

  function readDraft() {
    return createDraft(contact.email, Object.fromEntries(new FormData(form)));
  }

  renderLinks(document.querySelector("#social-links"), [
    ...profiles,
    { name: "Correo", ...gmail }
  ]);
  renderLinks(document.querySelector("#channels"), [
    { name: "Escribir por WhatsApp", symbol: "whatsapp", url: () => createWhatsAppLink(contact) },
    { name: `Llamar`, symbol: "phone", url: `tel:+${phone}` },
    ...profiles,
    { name: contact.email, ...gmail }
  ]);
  recipient.textContent = contact.email;
  recipient.href = "mailto:" + contact.email;

  for (const button of document.querySelectorAll("[data-copy]")) {
    button.addEventListener("click", () => copyText(contact.email, "Correo copiado", button));
  }
  document.querySelector("#copy-message").addEventListener("click", () => {
    if (form.reportValidity()) copyText(readDraft().body, "Mensaje copiado");
  });

  // El enlace inicia la descarga de forma nativa. Solo se mueve la flecha.
  function stopDownloadAnimation() {
    arrow.getAnimations().forEach(animation => animation.cancel());
  }
  reducedMotion.addEventListener("change", stopDownloadAnimation);
  download.addEventListener("click", event => {
    if (event.defaultPrevented || reducedMotion.matches) return;
    stopDownloadAnimation();
    arrow.animate({
      translate: ["none", "0 -1.5px", "0 3px", "none"],
      stroke: ["currentColor", "var(--accent)", "currentColor"],
      easing: "ease-in-out"
    }, 480);
  });

  const message = form.elements.message;
  message.addEventListener("input", () => {
    message.setCustomValidity(message.value.trim() ? "" : "Escribe tu mensaje.");
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    document.querySelector("#draft-help").hidden = false;
    window.open(readDraft().href, "_blank", "noopener,noreferrer");
  });
})();
