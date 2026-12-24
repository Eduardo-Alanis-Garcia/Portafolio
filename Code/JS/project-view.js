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

  function href(project) {
    return `#proyectos/${encodeURIComponent(project.id)}`;
  }

  function resolve(hash, items) {
    if (!hash.startsWith("#proyectos/")) return null;
    const index = items.findIndex(item => href(item) === hash);
    if (index < 0) return null;
    const total = items.length;
    return {
      project: items[index], index, total,
      previous: total > 1 ? items[(index + total - 1) % total] : null,
      next: total > 1 ? items[(index + 1) % total] : null
    };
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

  function preview(project) {
    const image = mediaURL(project.image);
    const hasPreview = image.startsWith("assets/images/") && /^[a-z0-9-]+$/.test(project.id);
    return mediaURL(project.cover) || (hasPreview ? `assets/previews/${project.id}.webp` : image);
  }

  function previewImage(project) {
    const [symbol] = typeOf(project.category);
    const cover = preview(project);
    if (!cover) return placeholder(symbol);
    const image = mediaURL(project.image);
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
    return img;
  }

  function card(project, isFeatured) {
    const { title, year, technologies, description } = project;
    const [symbol, type] = typeOf(project.category);
    const article = document.createElement("article");
    article.className = "project";
    const heading = isFeatured ? "h3" : "h2";
    article.innerHTML = `
      <div class="cover">
        <span class="project-type">${icon(symbol)} ${escapeHTML(type)}</span>
      </div>
      <div class="project-copy">
        <div class="project-title">
          <${heading}><a href="${escapeHTML(href(project))}">${escapeHTML(title)}</a></${heading}>
          <span class="project-arrow">${icon("arrow")}</span>
        </div>
        <p>${escapeHTML(description)}</p>
        <div class="project-base">${tagList(technologies)}<time>${escapeHTML(year)}</time></div>
      </div>`;

    article.querySelector(".cover").prepend(previewImage(project));
    return article;
  }

  function technologyList(technologies = []) {
    if (!technologies.length) return "";
    const tools = skillGroups.flatMap(group => group.tools);
    const tags = technologies.map(name => {
      const tool = tools.find(item => (item.projectTag || item.name) === name);
      const logo = tool ? `<img src="assets/stack/${escapeHTML(tool.logo)}" alt="" width="18" height="18">` : "";
      return `<li>${logo}${escapeHTML(name)}</li>`;
    });
    return `<section class="project-tools">
      <h2>Tecnologías y herramientas</h2>
      <ul class="tags">${tags.join("")}</ul>
    </section>`;
  }

  const backLink = `<a class="more project-back" href="#proyectos">${icon("arrow")} Todos los proyectos</a>`;

  function projectNavigation({ previous, next, index, total }) {
    const number = value => String(value).padStart(2, "0");
    return `<nav class="project-nav" aria-label="Navegación de proyectos">
      ${backLink}
      ${next ? `
        <span class="project-index">${number(index + 1)} <span>/ ${number(total)}</span></span>
        <a class="project-step" href="${escapeHTML(href(previous))}" rel="prev" aria-label="Proyecto anterior" title="${escapeHTML(previous.title)}">${icon("chevron")}</a>
        <a class="project-step" href="${escapeHTML(href(next))}" rel="next" aria-label="Siguiente proyecto" title="${escapeHTML(next.title)}">${icon("chevron")}</a>` : ""}
    </nav>`;
  }

  function nextProject(next) {
    return `<a class="next-project" href="${escapeHTML(href(next))}" rel="next">
      <div class="next-copy">
        <span class="eyebrow">Siguiente proyecto</span>
        <h2>${escapeHTML(next.title)}</h2>
        <span class="project-arrow">${icon("arrow")}</span>
      </div>
      <div class="cover"></div>
    </a>`;
  }

  function detail(route) {
    const { project, next } = route;
    const { title, year, alt, description, features = [], technologies, collaboration, notice, unavailable } = project;
    const [symbol, type] = typeOf(project.category);
    const cover = mediaURL(project.cover);
    const image = mediaURL(project.image) || cover;
    const video = mediaURL(project.video, true);
    const enlarge = image && !image.startsWith("blob:");
    const url = unavailable ? (enlarge ? image : "") : externalURL(project.url);
    const label = unavailable ? "Ampliar captura" : /\.pdf([?#]|$)/i.test(url) ? "Leer PDF" : "Visitar proyecto";
    const host = url && !unavailable ? new URL(url).hostname : "Vista previa";
    const content = document.createElement("article");
    content.className = "project-content";

    content.innerHTML = `
      ${projectNavigation(route)}
      <header class="detail-header">
        <div>
          <div class="project-meta eyebrow">
            <span>${icon(symbol)} ${escapeHTML(type)}</span>
            <time>${escapeHTML(year)}</time>
            ${collaboration ? "<span>Colaboración</span>" : ""}
          </div>
          <h1 id="detail-title">${escapeHTML(title)}<span class="period">.</span></h1>
        </div>
        ${url ? `<a class="button primary" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">
          ${label}<span class="arrow-disc">${icon("external")}</span>
        </a>` : ""}
      </header>
      ${notice ? `<p class="availability">${escapeHTML(notice)}</p>` : ""}
      ${unavailable ? `<p class="availability">El documento original no está disponible en el portal.</p>` : ""}
      <div class="project-media">
        ${image ? `<figure class="project-stage">
          ${cover && cover !== image ? `<img class="stage-cover" alt="" src="${escapeHTML(cover)}">` : ""}
          <a class="project-image" ${enlarge ? `href="${escapeHTML(image)}" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura en otra pestaña. ${escapeHTML(alt || title)}"` : ""}>
            <span class="image-bar" aria-hidden="true"><i></i><span>${escapeHTML(host)}</span>${enlarge ? icon("expand") : ""}</span>
            <img alt="${escapeHTML(alt || title)}" fetchpriority="high">
          </a>
        </figure>` : ""}
        ${video ? `<video controls playsinline preload="metadata" aria-label="Video de ${escapeHTML(title)}"></video>` : ""}
      </div>
      <div class="project-info">
        <section>
          <h2>Sobre el proyecto</h2>
          <p>${escapeHTML(description)}</p>
          ${features.length ? `<ul class="features">${features.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>` : ""}
        </section>
        ${technologyList(technologies)}
      </div>
      ${next ? nextProject(next) : ""}
      ${backLink}`;

    const media = content.querySelector(".project-media");
    if (image) {
      const img = media.querySelector(".project-image img");
      img.addEventListener("error", () => {
        const stage = media.querySelector(".project-stage");
        if (video) stage.remove();
        else stage.replaceWith(placeholder(symbol));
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
    if (!image && !video) media.append(placeholder(symbol));
    if (next) content.querySelector(".next-project .cover").append(previewImage(next));
    return content;
  }

  return { card, detail, href, resolve, preview, categories: [...types.keys()] };
})();
