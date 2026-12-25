(() => {
  const form = document.querySelector("#message-form");
  const recipient = document.querySelector("#recipient");
  const feedback = document.querySelector("#notice");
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
      link.innerHTML = `${icon(symbol)}<span>${escapeHTML(name)}</span>${link.target === "_blank" ? icon("external") : ""}`;
      container.append(link);
    }
  }

  function notify(message) {
    clearTimeout(timeout);
    feedback.textContent = message;
    timeout = setTimeout(() => { feedback.textContent = ""; }, 2800);
  }

  async function copyText(text, success) {
    try {
      await navigator.clipboard.writeText(text);
      notify(success);
    } catch {
      // En algunos navegadores file: y HTTP no tienen acceso al portapapeles.
      window.prompt("Selecciona y copia el texto", text);
    }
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
    button.addEventListener("click", () => copyText(contact.email, "Correo copiado"));
  }
  document.querySelector("#copy-message").addEventListener("click", () => {
    if (form.reportValidity()) copyText(readDraft().body, "Mensaje copiado");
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
