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
  const { title, year, description, technologies, features } = project;
  // Una búsqueda del lenguaje R no debe coincidir con cualquier palabra que contenga la letra.
  if (query === "r") return technologies.includes("R");
  return normalizeText([title, year, description, ...technologies, ...features].join(" ")).includes(query);
}

function createDraft(recipient, { name, email, message }) {
  const body = [message.trim(), "", name.trim(), email.trim()].join("\r\n");
  const subject = "Contacto desde el portafolio · " + name.trim();
  const href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { body, href };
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
  return () => select(0);
}
