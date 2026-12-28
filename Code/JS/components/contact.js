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
  const mail = {
    symbol: "mail",
    url: `mailto:${contact.email}`,
    title: "Redactar en tu aplicación de correo predeterminada"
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
    { name: "Correo", ...mail }
  ]);
  renderLinks(document.querySelector("#channels"), [
    { name: "Escribir por WhatsApp", symbol: "whatsapp", url: () => createWhatsAppLink(contact) },
    { name: `Llamar`, symbol: "phone", url: `tel:+${phone}` },
    ...profiles,
    { name: contact.email, ...mail },
    {
      name: "Escribir en Gmail",
      symbol: "globe",
      url: createGmailLink(contact.email),
      title: "Redactar en Gmail (se abre en una pestaña nueva)"
    }
  ]);
  recipient.textContent = contact.email;
  recipient.href = mail.url;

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
    const draft = readDraft();
    document.querySelector("#draft-help").hidden = false;
    if (event.submitter?.value === "gmail") {
      window.open(draft.href, "_blank", "noopener,noreferrer");
    } else {
      window.location.href = draft.mailto;
    }
  });
})();
