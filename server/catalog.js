const { randomUUID } = require("node:crypto");
const initialProjects = require("../Code/data/projects.js");

const mediaFields = ["image", "cover", "video"];
const originalImages = new Set(initialProjects.flatMap(p => [p.image, p.cover]).filter(Boolean));

function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

function text(value = "", max = 120) {
  if (typeof value !== "string" || value.trim().length > max) {
    fail(400, `Revisa los textos. Se superó un límite de ${max} caracteres.`);
  }
  return value.trim();
}

function entries(value = [], limit, label) {
  if (!Array.isArray(value) || value.length > 20) fail(400, "Admite hasta 20 " + label + ".");
  return [...new Set(value.map(item => text(item, limit)).filter(Boolean))];
}

function link(value) {
  const result = text(value, 2048);
  if (!result) return "";
  const parsed = URL.parse(result);
  if (!parsed || !["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) {
    fail(400, "Escribe enlaces completos que empiecen por https:// o http://.");
  }
  return parsed.href;
}

function validate(input, publish, media) {
  if (!input || typeof input !== "object") fail(400, "Faltan los datos del proyecto.");
  const project = {
    title: text(input.title),
    year: text(input.year, 4),
    category: text(input.category, 40),
    description: text(input.description, 1800),
    alt: text(input.alt, 240),
    url: link(input.url),
    repository: link(input.repository),
    technologies: entries(input.technologies, 48, "tecnologías"),
    features: entries(input.features, 300, "funciones"),
    notice: text(input.notice, 300),
    collaboration: input.collaboration === true,
    unavailable: input.unavailable === true
  };
  if (!project.title) fail(400, "Añade un título al proyecto.");
  if (publish && (!project.category || !project.description || !project.year)) {
    fail(400, "Para publicar, añade la categoría, el año y una descripción.");
  }
  if (project.year && !/^[12]\d{3}$/.test(project.year)) fail(400, "Revisa el año del proyecto.");
  if (project.category.toLowerCase() === "todos") fail(400, "Elige otra categoría. Todos es el filtro general.");

  for (const key of mediaFields) {
    const file = text(input[key], 400);
    if (!file) continue;
    const video = /\.(mp4|webm)$/.test(file);
    if ((key === "video") !== video || !(originalImages.has(file) || (file.startsWith("/media/") && media.exists(file)))) {
      fail(400, "No se encontró uno de los archivos. Vuelve a seleccionarlo.");
    }
    project[key] = file;
  }
  return project;
}

function mediaUrls(item) {
  return mediaFields.map(field => item?.[field]).filter(url => url?.startsWith("/media/"));
}

function createCatalog(db, media) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS portfolio (
      id TEXT PRIMARY KEY, revision INTEGER NOT NULL, position INTEGER NOT NULL,
      published TEXT, draft TEXT, modified INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS uploads (url TEXT PRIMARY KEY, created INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS imports (name TEXT PRIMARY KEY);
  `);

  // Una marca separada evita reimportar los originales si se vacía todo el catálogo.
  db.exec("BEGIN IMMEDIATE");
  try {
    if (db.prepare("INSERT OR IGNORE INTO imports VALUES ('originals')").run().changes) {
      const insert = db.prepare("INSERT INTO portfolio VALUES (?, 1, ?, ?, NULL, ?)");
      initialProjects.forEach((item, index) => insert.run(item.id, index, JSON.stringify(item), Date.now()));
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  function list() {
    return db.prepare("SELECT * FROM portfolio ORDER BY position").all().map(row => ({
      id: row.id, revision: row.revision, modified: row.modified,
      published: JSON.parse(row.published), draft: JSON.parse(row.draft)
    }));
  }

  function published() {
    return db.prepare("SELECT published FROM portfolio WHERE published IS NOT NULL ORDER BY position")
      .all().map(row => JSON.parse(row.published));
  }

  function referenced(url, includeDrafts = false) {
    const items = includeDrafts ? list().flatMap(row => [row.published, row.draft]) : published();
    return items.some(item => mediaUrls(item).includes(url));
  }

  function prune() {
    const orphaned = db.prepare("SELECT url FROM uploads WHERE created < ?").all(Date.now() - 86400000);
    for (const { url } of orphaned) {
      if (referenced(url, true)) continue;
      media.remove(url);
      db.prepare("DELETE FROM uploads WHERE url = ?").run(url);
    }
  }

  function track(url) {
    db.prepare("INSERT INTO uploads VALUES (?, ?)").run(url, Date.now());
  }

  function change({ id, revision, action, project, promote }) {
    if (!["publish", "save", "withdraw", "delete"].includes(action)) fail(400, "Acción desconocida.");
    if (id && typeof id !== "string") fail(400, "Identificador incorrecto.");
    const existing = id && db.prepare("SELECT * FROM portfolio WHERE id = ?").get(id);
    if (id && (!existing || existing.revision !== revision)) {
      fail(409, "El proyecto cambió en otra pestaña. Actualiza la página antes de continuar.");
    }
    if (!existing && ["withdraw", "delete"].includes(action)) fail(404, "Proyecto no encontrado.");
    if (action === "delete") {
      db.prepare("DELETE FROM portfolio WHERE id = ?").run(id);
      return;
    }

    const key = existing?.id || randomUUID();
    const old = existing?.published || null;
    let live = old;
    let draft;
    if (action === "withdraw") {
      if (!old) fail(400, "El proyecto ya está en borrador.");
      draft = existing.draft || old;
      live = null;
    } else {
      const next = JSON.stringify({ ...validate(project, action === "publish", media), id: key });
      if (action === "publish") {
        live = next;
        draft = null;
      } else {
        draft = next;
      }
    }

    let position = existing?.position;
    if (!existing || (action === "publish" && promote === true)) {
      position = db.prepare("SELECT COALESCE(MIN(position),0)-1 AS first FROM portfolio").get().first;
    }
    db.prepare("INSERT OR REPLACE INTO portfolio VALUES (?, ?, ?, ?, ?, ?)").run(
      key, (existing?.revision || 0) + 1, position, live, draft, Date.now()
    );
    return key;
  }

  function update(payload) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const id = change(payload);
      db.exec("COMMIT");
      return id;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  return { list, published, referenced, update, track, prune };
}

module.exports = { createCatalog };
