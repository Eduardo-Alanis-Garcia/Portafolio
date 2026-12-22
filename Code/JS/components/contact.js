(() => {
  const form = document.querySelector("#message-form");
  const recipient = document.querySelector("#recipient");
  const feedback = document.querySelector("#notice");
  const phone = contact.phone.replace(/\D/g, "");
  const channels = [
    {
      name: "Escribir por WhatsApp",
      symbol: "whatsapp",
      url: () => createWhatsAppLink(contact),
      direct: true
    },
    { name: `Llamar al ${contact.phone}`, symbol: "phone", url: `tel:+${phone}`, direct: true },
    { name: "GitHub", symbol: "github", url: contact.github },
    { name: "LinkedIn", symbol: "linkedin", url: contact.linkedin },
    { name: "Correo", symbol: "mail", url: "mailto:" + contact.email }
  ];
  let timeout;

  function renderLinks(container, contactPage) {
    for (const { name, symbol, url, direct } of channels) {
      if (direct && !contactPage) continue;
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
      if (direct) link.className = "button secondary";
      if (link.protocol === "https:") {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      const label = contactPage && symbol === "mail" ? contact.email : name;
      link.setAttribute("aria-label", label);
      link.title = name;
      link.innerHTML = `${icon(symbol)}<span>${escapeHTML(label)}</span>${icon("external")}`;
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

  renderLinks(document.querySelector("#social-links"), false);
  renderLinks(document.querySelector("#channels"), true);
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
    window.location.href = readDraft().href;
  });
})();
