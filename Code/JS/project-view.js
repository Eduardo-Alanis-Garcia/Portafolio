const projectView = (() => {
  const types = new Map([
    ["Mapas", ["map", "Mapa interactivo"]],
    ["Aplicaciones", ["globe", "Aplicación web"]],
    ["Tableros", ["chart", "Tablero"]],
    ["Proyectos propios", ["code", "Proyecto propio"]],
    ["Publicaciones", ["layers", "Publicación"]]
  ]);

  function typeOf(category) {
    return types.get(category) || ["layers", category || "Proyecto"];
  }

  function href(project) {
    return `#proyectos/${encodeURIComponent(project.id)}`;
  }

  function backLink(section) {
    if (section === "#inicio") return { href: section, label: "Volver al inicio" };
    if (section === "#stack") return { href: section, label: "Volver a herramientas" };
    return { href: "#proyectos", label: "Volver al catálogo" };
  }

  function resolve(hash, items, section) {
    if (!hash.startsWith("#proyectos/")) return null;
    const index = items.findIndex(item => href(item) === hash);
    if (index < 0) return null;
    const total = items.length;
    return {
      project: items[index], index, total, back: backLink(section),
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

  // Las capturas del catálogo se publican en varios anchos. Los archivos subidos
  // y los proyectos sin variantes conservan su dirección original.
  function variants(project, customCover = false) {
    const { id, imageSize } = project;
    if (!imageSize || !/^[a-z0-9-]+$/.test(id) || !mediaURL(project.image).startsWith("assets/images/")) return null;
    const folder = customCover ? "assets/covers" : "assets/previews";
    const base = `${folder}/${id}.webp`;
    if (customCover && project.cover !== base) return null;
    const path = width => `${folder}/${width}/${id}.webp`;
    const baseWidth = customCover ? 1200 : 880;
    const widths = customCover ? [560, 880, 1200] : [560, 880, 1120, 1600];
    return {
      thumbnail: path(176),
      srcset: widths.map(width => `${width === baseWidth ? base : path(width)} ${width}w`).join(", ")
    };
  }

  function thumbnail(project) {
    return variants(project, !!project.cover)?.thumbnail || preview(project);
  }

  function loadImage(img, src, sources, sizes, onError) {
    img.addEventListener("error", () => {
      if (img.srcset) img.removeAttribute("srcset");
      else onError();
    });
    if (sources) {
      img.sizes = sizes;
      img.srcset = sources.srcset;
    }
    img.src = src;
  }

  function previewImage(project, sizes = "auto, (max-width: 705px) 90vw, min(44vw, 548px)") {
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
    loadImage(img, cover, variants(project, !!project.cover), sizes, () => {
      if (image && img.getAttribute("src") !== image) img.src = image;
      else img.replaceWith(placeholder(symbol));
    });
    return img;
  }

  function card(project, isFeatured) {
    const { title, year, technologies, description } = project;
    const [symbol, type] = typeOf(project.category);
    const article = document.createElement("article");
    article.className = "project";
    const heading = isFeatured ? "h3" : "h2";
    article.innerHTML = `
      <div class="cover${project.category === "Publicaciones" ? "" : " is-capture"}">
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

  function technologyList(technologies) {
    const tools = skillGroups.flatMap(group => group.tools);
    const items = technologies.map(name => {
      const tool = tools.find(item => (item.projectTag || item.name) === name);
      const logo = tool ? `<img src="assets/stack/${escapeHTML(tool.logo)}" alt="" width="18" height="18">` : "";
      return `<li>${logo}${escapeHTML(name)}</li>`;
    });
    return `<ul class="project-tools">${items.join("")}</ul>`;
  }

  function projectNavigation({ previous, next, index, total, back }) {
    return `<nav class="project-nav" aria-label="Navegación de proyectos">
      <a class="more project-back" href="${back.href}" aria-keyshortcuts="Escape">${icon("arrow")} ${back.label}</a>
      ${next ? `
        <span class="project-index">${index + 1} de ${total}</span>
        <a class="project-step" href="${escapeHTML(href(previous))}" rel="prev" aria-keyshortcuts="ArrowLeft" aria-label="Proyecto anterior" title="${escapeHTML(previous.title)}">${icon("chevron")}</a>
        <a class="project-step" href="${escapeHTML(href(next))}" rel="next" aria-keyshortcuts="ArrowRight" aria-label="Siguiente proyecto" title="${escapeHTML(next.title)}">${icon("chevron")}</a>` : ""}
    </nav>`;
  }

  // Deja fuera los márgenes del visor cuando la captura muestra un documento.
  function cropDocument(img, { documentCrop: [left, width], imageSize }) {
    const page = document.createElement("span");
    page.className = "document-page";
    page.style.setProperty("--ratio", width / imageSize[1]);
    img.style.width = `${100 * imageSize[0] / width}%`;
    img.style.marginLeft = `${-100 * left / width}%`;
    img.replaceWith(page);
    page.append(img);
  }

  // En el móvil la captura se acerca a su contenido y deja fuera menús y logotipos.
  function cropCapture(img, { mobileCrop: [left, top, width], imageSize }) {
    img.classList.add("is-cropped");
    img.style.setProperty("--crop-width", `${100 * imageSize[0] / width}%`);
    img.style.setProperty("--crop-offset", `${-100 * left / imageSize[0]}% ${-100 * top / imageSize[1]}%`);
  }

  function detail(route) {
    const { project, next } = route;
    const { title, year, alt, description, features = [], technologies = [], collaboration, notice, unavailable, imageSize } = project;
    const [symbol, type] = typeOf(project.category);
    const image = mediaURL(project.image) || mediaURL(project.cover);
    const video = mediaURL(project.video, true);
    const enlarge = image && !image.startsWith("blob:");
    const url = unavailable ? "" : externalURL(project.url);
    const label = url === project.repository ? "Ver repositorio"
      : /\.pdf([?#]|$)/i.test(url) ? "Leer PDF" : "Visitar proyecto";
    const isDocument = !!(image && imageSize && project.documentCrop);
    const content = document.createElement("article");
    content.className = "project-content";
    // El ancho de la captura se calcula a partir del alto disponible en la pantalla.
    if (imageSize && !isDocument) content.style.setProperty("--ratio", imageSize[0] / imageSize[1]);

    content.innerHTML = `
      <div class="detail-layout">
        ${projectNavigation(route)}
        <header class="detail-heading">
          <p class="project-meta">${[type, year, collaboration && "Colaboración"].filter(Boolean).map(item => `<span>${escapeHTML(item)}</span>`).join("")}</p>
          <h1 id="detail-title"${/\S{16}/.test(title) ? ' class="has-long-word"' : ""}>${escapeHTML(title)}<span class="period">.</span></h1>
        </header>
        <div class="project-media">
          ${image ? `<button type="button" class="project-image${isDocument ? " is-document" : ""}" ${enlarge ? `aria-haspopup="dialog" aria-label="Ampliar captura. ${escapeHTML(alt || title)}"` : "disabled"}>
            <img alt="${escapeHTML(alt || title)}" fetchpriority="high">
          </button>` : ""}
          ${video ? `<video controls playsinline preload="metadata" aria-label="Video de ${escapeHTML(title)}"></video>` : ""}
        </div>
        <div class="detail-lead">
          <p>${escapeHTML(description)}</p>
          ${notice ? `<p class="availability">${escapeHTML(notice)}</p>` : ""}
          ${unavailable ? `<p class="availability">El documento original no está disponible en el portal.</p>` : ""}
          <div class="actions">
            ${url ? `<a class="button primary" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${label}<span class="arrow-disc">${icon("external")}</span></a>` : ""}
            ${enlarge && unavailable ? `<button type="button" class="button primary" aria-haspopup="dialog">Ampliar captura<span class="arrow-disc">${icon("expand")}</span></button>` : ""}
            ${enlarge && !unavailable ? `<button type="button" class="button secondary enlarge" aria-haspopup="dialog">${icon("expand")} <span>Ampliar</span></button>` : ""}
          </div>
        </div>
        <div class="project-info">
          ${features.length ? `<section>
            <h2>Qué incluye</h2>
            <ul class="features">${features.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>
          </section>` : ""}
          ${technologies.length ? `<section>
            <h2>Herramientas</h2>
            ${technologyList(technologies)}
          </section>` : ""}
        </div>
        ${next ? `<a class="next-project" href="${escapeHTML(href(next))}" rel="next">
          <span class="next-caption">
            <span>Siguiente proyecto</span>
            <strong>${escapeHTML(next.title)}</strong>
            <span class="arrow-disc">${icon("arrow")}</span>
          </span>
        </a>` : ""}
      </div>`;

    if (next) {
      content.querySelector(".next-project").prepend(previewImage(next, "auto, (max-width: 999px) 90vw, 25vw"));
    }

    const media = content.querySelector(".project-media");
    if (image) {
      const img = media.querySelector("img");
      const captures = [img];
      if (enlarge) captures.push(setupLightbox(content, img, "Captura ampliada"));
      for (const capture of captures) {
        if (imageSize) [capture.width, capture.height] = imageSize;
        if (isDocument) cropDocument(capture, project);
      }
      if (imageSize && project.mobileCrop) cropCapture(img, project);
      const visibleWidth = project.mobileCrop?.[2] || project.documentCrop?.[1];
      const mobileWidth = imageSize && visibleWidth ? Math.round(100 * imageSize[0] / visibleWidth) : 100;
      loadImage(img, image, variants(project), `(max-width: 560px) ${mobileWidth}vw, (max-width: 999px) 90vw, 75vw`, () => {
        const stage = media.querySelector(".project-image");
        if (video) stage.remove();
        else stage.replaceWith(placeholder(symbol));
        content.querySelector(unavailable ? ".primary" : ".enlarge")?.remove();
      });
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
    return content;
  }

  return { card, detail, href, resolve, preview, thumbnail, categories: [...types.keys()] };
})();
