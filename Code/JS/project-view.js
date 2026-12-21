const projectView = (() => {
  const types = new Map([
    ["Mapas", ["map", "Mapa interactivo"]],
    ["Aplicaciones", ["globe", "Aplicación web"]],
    ["Tableros", ["chart", "Tablero"]],
    ["Publicaciones", ["layers", "Publicación"]]
  ]);

  function typeOf(category) {
    return types.get(category) || ["layers", category || "Proyecto"];
  }

  function externalURL(value) {
    if (typeof value !== "string" || !/^https?:\/\//i.test(value)) return "";
    try {
      const url = new URL(value);
      return url.username || url.password ? "" : url.href;
    } catch {
      return "";
    }
  }

  // Solo las vistas previas locales usan objetos blob. Nunca se abren como páginas.
  function mediaURL(value, video = false) {
    if (typeof value !== "string" || !value) return "";
    if (value.startsWith("blob:")) {
      const prefix = `blob:${location.origin}/`;
      return value.startsWith(prefix) && /^[\w-]+$/.test(value.slice(prefix.length)) ? value : "";
    }

    const asset = /^assets\/[\p{L}\p{M}\p{N} _.'()/-]+$/u.test(value) && !value.includes("..");
    const upload = /^\/media\/[\w-]+\.\w+$/.test(value);
    const extension = video ? /\.(mp4|webm)$/i : /\.(png|jpe?g|webp|gif|avif)$/i;
    return (asset || upload) && extension.test(value) ? value : "";
  }

  function placeholder(symbol) {
    const art = document.createElement("div");
    art.className = "project-art";
    art.setAttribute("aria-hidden", "true");
    art.innerHTML = icon(symbol);
    return art;
  }

  function card(project, isFeatured, onOpen) {
    const { title, id, year, technologies, description } = project;
    const [symbol, type] = typeOf(project.category);
    const image = mediaURL(project.image);
    const hasPreview = image.startsWith("assets/images/") && /^[a-z0-9-]+$/.test(id);
    const cover = mediaURL(project.cover) || (hasPreview ? `assets/previews/${id}.webp` : image);
    const article = document.createElement("article");
    article.className = "project";
    const heading = isFeatured ? "h3" : "h2";
    article.innerHTML = `
      <div class="cover">
        <span class="project-type">${icon(symbol)} ${escapeHTML(type)}</span>
      </div>
      <div class="project-copy">
        <div class="project-title">
          <${heading}><button type="button" aria-haspopup="dialog">${escapeHTML(title)}</button></${heading}>
          <span class="project-arrow">${icon("external")}</span>
        </div>
        <p>${escapeHTML(description)}</p>
        <div class="project-base">${tagList(technologies)}<time>${escapeHTML(year)}</time></div>
      </div>`;

    const frame = article.querySelector(".cover");
    if (cover) {
      const img = document.createElement("img");
      img.loading = "lazy";
      img.decoding = "async";
      img.width = 880;
      img.height = 440;
      img.alt = "";
      img.addEventListener("error", () => {
        if (image && img.getAttribute("src") !== image) img.src = image;
        else img.replaceWith(placeholder(symbol));
      });
      img.src = cover;
      frame.prepend(img);
    } else {
      frame.prepend(placeholder(symbol));
    }

    article.querySelector("button").addEventListener("click", () => onOpen(project));
    return article;
  }

  function detail(project) {
    const { title, year, alt, description, features = [], technologies, collaboration, notice, unavailable } = project;
    const [symbol, type] = typeOf(project.category);
    const image = mediaURL(project.image) || mediaURL(project.cover);
    const video = mediaURL(project.video, true);
    const enlarge = image && !image.startsWith("blob:");
    const url = unavailable ? (enlarge ? image : "") : externalURL(project.url);
    const repository = externalURL(project.repository);
    const label = unavailable ? "Ampliar captura" : /\.pdf([?#]|$)/i.test(url) ? "Leer PDF" : "Visitar proyecto";
    const content = document.createElement("div");
    content.className = "project-content";

    content.innerHTML = `
      ${image ? `<a class="project-image" ${enlarge ? `href="${escapeHTML(image)}" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura en otra pestaña"` : ""}>
        <img alt="${escapeHTML(alt || title)}">
      </a>` : ""}
      ${video ? `<video controls playsinline preload="metadata" aria-label="Video de ${escapeHTML(title)}"></video>` : ""}
      <div class="project-info">
        <span class="eyebrow">${escapeHTML(type)} · ${escapeHTML(year)}${collaboration ? " · Colaboración" : ""}</span>
        <h2>${escapeHTML(title)}</h2>
        <p>${escapeHTML(description)}</p>
        ${features.length ? `<ul class="features">${features.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>` : ""}
        ${tagList(technologies)}
        ${notice ? `<p class="availability">${escapeHTML(notice)}</p>` : ""}
        ${unavailable ? `<p class="availability">El documento original no está disponible en el portal.${enlarge ? " Puedes ampliar la captura." : ""}</p>` : ""}
        ${url || repository ? `<div class="actions">
          ${url ? `<a class="button primary" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">
            ${label}<span class="arrow-disc">${icon("external")}</span>
          </a>` : ""}
          ${repository ? `<a class="button secondary" href="${escapeHTML(repository)}" target="_blank" rel="noopener noreferrer">${icon("github")} Código en GitHub</a>` : ""}
        </div>` : ""}
      </div>`;

    if (image) {
      const img = content.querySelector("img");
      img.addEventListener("error", () => {
        if (video) img.parentElement.remove();
        else img.parentElement.replaceWith(placeholder(symbol));
        if (unavailable) content.querySelector(".primary")?.remove();
      }, { once: true });
      img.src = image;
    }
    if (video) {
      const player = content.querySelector("video");
      player.addEventListener("error", () => {
        const message = document.createElement("p");
        message.className = "video-error";
        message.textContent = "No se pudo reproducir el video.";
        player.replaceWith(message);
      }, { once: true });
      player.src = video;
    }
    if (!image && !video) content.prepend(placeholder(symbol));
    return content;
  }

  return { card, detail, categories: [...types.keys()] };
})();
