function icon(name) {
  return `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
}

function escapeHTML(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, character => entities[character]);
}

function tagList(items = []) {
  if (!items.length) return "";
  return `<ul class="tags">${items.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>`;
}

function normalizeText(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function matchesProject(project, search) {
  const query = normalizeText(search.trim());
  if (!query) return true;
  const { title, year, category, description, technologies, features } = project;
  // Una búsqueda del lenguaje R no debe coincidir con cualquier palabra que contenga la letra.
  if (query === "r") return technologies.includes("R");
  return normalizeText([title, year, category, description, ...technologies, ...features].join(" ")).includes(query);
}

function createWhatsAppLink({ phone, whatsappMessage }, now = new Date()) {
  const hour = now.getHours();
  const greeting = hour < 6 || hour >= 18 ? "buenas noches" : hour < 12 ? "buenos días" : "buenas tardes";
  const message = `Hola, ${greeting}.\n${whatsappMessage}`;
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

function createGmailLink(recipient) {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}`;
}

function createDraft(recipient, { name, email, message }) {
  const body = [message.trim(), "", name.trim(), email.trim()].join("\r\n");
  const subject = encodeURIComponent("Contacto desde el portafolio · " + name.trim());
  const href = `${createGmailLink(recipient)}&su=${subject}&body=${encodeURIComponent(body)}`;
  const mailtoBody = body.replace(/\r\n?|\n/g, "\r\n");
  const mailto = `mailto:${recipient}?subject=${subject}&body=${encodeURIComponent(mailtoBody)}`;
  return { body, href, mailto };
}

function setupFilters(element, labels, onChange) {
  const buttons = labels.map((label, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-pressed", String(index === 0));
    button.addEventListener("click", () => select(index));
    return button;
  });

  function select(index) {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    onChange(labels[index]);
  }

  element.replaceChildren(...buttons);
  return label => select(Math.max(0, labels.indexOf(label)));
}
