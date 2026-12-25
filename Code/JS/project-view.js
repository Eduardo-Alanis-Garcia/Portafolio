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
    const sizes = "auto, (max-width: 705px) 90vw, min(44vw, 548px)";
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

  function technologyList(technologies) {
    const tools = skillGroups.flatMap(group => group.tools);
    const items = technologies.map(name => {
      const tool = tools.find(item => (item.projectTag || item.name) === name);
      const logo = tool ? `<img src="assets/stack/${escapeHTML(tool.logo)}" alt="" width="18" height="18" loading="lazy">` : "";
      return `<li>${escapeHTML(name)}${logo}</li>`;
    });
    return `<ul>${items.join("")}</ul>`;
  }

  function projectNavigation({ previous, next, index, total }) {
    return `<nav class="project-nav" aria-label="Navegación de proyectos">
      <a class="project-back" href="#proyectos">${icon("arrow")} Volver al catálogo</a>
      ${next ? `
        <span class="project-index">${index + 1} de ${total}</span>
        <a class="project-step" href="${escapeHTML(href(previous))}" rel="prev" aria-label="Proyecto anterior" title="${escapeHTML(previous.title)}">${icon("chevron")}</a>
        <a class="project-step" href="${escapeHTML(href(next))}" rel="next" aria-label="Siguiente proyecto" title="${escapeHTML(next.title)}">${icon("chevron")}</a>` : ""}
    </nav>`;
  }

  // El fondo sale de la portada, del mapa en versión nocturna o de los colores de la captura.
  function ambience(project) {
    const cover = mediaURL(project.cover);
    const source = cover || (project.mapFocus ? preview(project) : thumbnail(project));
    if (!source) return "";
    const img = document.createElement("img");
    img.alt = "";
    img.decoding = "async";
    img.fetchPriority = "low";
    img.className = "ambience " + (cover ? "is-cover" : project.mapFocus ? "is-map" : "is-blurred");
    if (!cover && project.mapFocus) img.style.setProperty("--map-focus", project.mapFocus);
    const sources = cover || project.mapFocus ? variants(project, !!cover) : null;
    loadImage(img, source, sources, cover ? "max(100vw, 1200px)" : "max(150vw, 1600px)", () => img.remove());
    return img;
  }

  // Deja fuera los márgenes del visor cuando la captura muestra un documento.
  function cropDocument(img, { documentCrop, imageSize }) {
    if (!documentCrop || !imageSize) return;
    const [left, width] = documentCrop;
    img.parentElement.style.aspectRatio = `${width} / ${imageSize[1]}`;
    img.style.width = `${100 * imageSize[0] / width}%`;
    img.style.marginLeft = `${-100 * left / width}%`;
  }

  function nextProject(next) {
    return `<a class="next-project${next.documentCrop ? " is-document" : ""}" href="${escapeHTML(href(next))}" rel="next">
      <div class="next-copy">
        <p>Siguiente proyecto</p>
        <h2>${escapeHTML(next.title)}</h2>
        <span class="project-arrow">${icon("arrow")}</span>
      </div>
      <div class="next-plate"></div>
    </a>`;
  }

  function nextPlate(next) {
    const img = document.createElement("img");
    const image = mediaURL(next.image) || preview(next);
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    if (next.imageSize) [img.width, img.height] = next.imageSize;
    if (image) loadImage(img, image, variants(next), "(max-width: 745px) 100vw, max(820px, 56vw)", () => img.parentElement.remove());
    return image ? img : "";
  }

  function detail(route) {
    const { project, next } = route;
    const { title, year, alt, description, features = [], technologies = [], collaboration, notice, unavailable, documentCrop } = project;
    const [symbol, type] = typeOf(project.category);
    const image = mediaURL(project.image) || mediaURL(project.cover);
    const video = mediaURL(project.video, true);
    const enlarge = image && !image.startsWith("blob:");
    const url = unavailable ? (enlarge ? image : "") : externalURL(project.url);
    const label = unavailable ? "Ampliar captura" : /\.pdf([?#]|$)/i.test(url) ? "Leer PDF" : "Visitar proyecto";
    const newTab = address => `href="${escapeHTML(address)}" target="_blank" rel="noopener noreferrer"`;
    const facts = [
      technologies.length && ["Herramientas", technologyList(technologies)],
      collaboration && ["Autoría", "Colaboración"],
      url && !unavailable && ["Publicado en", `<a class="fact-link" ${newTab(url)}>
        <span>${escapeHTML(new URL(url).hostname).replaceAll(".", ".<wbr>")}</span>${icon("external")}</a>`]
    ].filter(Boolean);
    const content = document.createElement("article");
    content.className = "project-content";
    content.classList.toggle("is-document", !!(image && documentCrop));
    content.classList.toggle("has-long-word", /\S{16}/.test(title));

    content.innerHTML = `
      <div class="detail-hero">
        <div class="detail-inner">
          ${projectNavigation(route)}
          <header class="detail-header">
            <div class="detail-heading">
              <p>${escapeHTML([type, year].filter(Boolean).join(", "))}</p>
              <h1 id="detail-title">${escapeHTML(title)}<span class="period">.</span></h1>
            </div>
            <div class="detail-lead">
              <p>${escapeHTML(description)}</p>
              ${notice ? `<p class="availability">${escapeHTML(notice)}</p>` : ""}
              ${unavailable ? `<p class="availability">El documento original no está disponible en el portal.</p>` : ""}
              ${url ? `<a class="button primary" ${newTab(url)}>
                ${label}<span class="arrow-disc">${icon(unavailable ? "expand" : "external")}</span>
              </a>` : ""}
            </div>
          </header>
        </div>
      </div>
      <div class="project-media">
        ${image ? `<figure class="project-stage">
          <a class="project-image" ${enlarge ? `${newTab(image)} aria-label="Ampliar captura en otra pestaña. ${escapeHTML(alt || title)}"` : ""}>
            <img alt="${escapeHTML(alt || title)}" fetchpriority="high">
          </a>
          ${enlarge ? `<figcaption aria-hidden="true">
            <span class="caption">${escapeHTML(alt)}</span>
            <span class="pan-hint">Desliza para recorrer</span>
            ${unavailable ? "" : `<a ${newTab(image)} tabindex="-1">${icon("expand")} Ampliar</a>`}
          </figcaption>` : ""}
        </figure>` : ""}
        ${video ? `<video controls playsinline preload="metadata" aria-label="Video de ${escapeHTML(title)}"></video>` : ""}
      </div>
      <div class="project-info">
        ${features.length ? `<section>
          <h2>Qué incluye</h2>
          <ul class="features">${features.map(item => `<li>${escapeHTML(item.replace(/\.$/, ""))}</li>`).join("")}</ul>
        </section>` : ""}
        ${facts.length ? `<section class="project-facts">
          <h2>Ficha técnica</h2>
          <dl>${facts.map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join("")}</dl>
        </section>` : ""}
      </div>
      ${next ? nextProject(next) : ""}`;

    content.querySelector(".detail-hero").prepend(ambience(project));
    const media = content.querySelector(".project-media");
    if (image) {
      const img = media.querySelector(".project-image img");
      if (project.imageSize) [img.width, img.height] = project.imageSize;
      cropDocument(img, project);
      // En el teléfono la captura es más ancha que la pantalla y el recorrido empieza en el centro.
      if (!documentCrop) img.addEventListener("load", () => {
        const view = img.parentElement;
        view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
      }, { once: true });
      const sizes = documentCrop ? "1100px" : "(max-width: 666px) 640px, min(90vw, 1120px)";
      loadImage(img, image, variants(project), sizes, () => {
        const stage = media.querySelector(".project-stage");
        if (video) stage.remove();
        else stage.replaceWith(placeholder(symbol));
        content.classList.remove("is-document");
        if (unavailable) content.querySelector(".primary")?.remove();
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
    if (next) {
      const link = content.querySelector(".next-project");
      const plate = link.querySelector(".next-plate");
      link.prepend(ambience(next));
      plate.append(nextPlate(next));
      if (plate.firstChild?.nodeName === "IMG") cropDocument(plate.firstChild, next);
      else plate.remove();
    }
    return content;
  }

  return { card, detail, href, resolve, preview, thumbnail, categories: [...types.keys()] };
})();
