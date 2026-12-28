const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const html = read("index.html");
const scripts = Array.from(html.matchAll(/<script src="([^"]+)"/g), match => match[1]);
const files = ["Code", "assets"].flatMap(dir =>
  fs.readdirSync(path.join(root, dir), { recursive: true })
    .map(file => dir + "/" + file.split(path.sep).join("/"))
);
const data = ["Code/data/projects.js", "Code/data/profile.js", "Code/JS/shared.js"].map(read).join("\n");
const { projects, milestones, academicActivities, skillGroups, matchesProject, contact, createDraft, createWhatsAppLink, createGmailLink } = vm.runInNewContext(
  data + "\n({ projects, milestones, academicActivities, skillGroups, matchesProject, contact, createDraft, createWhatsAppLink, createGmailLink })"
);

function assertLocal(file) {
  assert.ok(files.includes(file), "Recurso ausente o con distinta capitalización: " + file);
}

test("El HTML enlaza recursos existentes y el JavaScript es válido", () => {
  assert.ok(scripts.length > 0);
  scripts.forEach(file => new vm.Script(read(file), { filename: file }));
  for (const [, file] of html.matchAll(/(?:src|href|data-full)="((?:assets|Code)\/[^"]+)"/g)) assertLocal(file);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), id);
  for (const group of skillGroups) assert.ok(ids.includes(group.icon));
});

test("Cada carga comienza en modo oscuro aunque se haya guardado el modo claro", () => {
  const documentElement = { dataset: {} };
  vm.runInNewContext(read("Code/JS/preferences.js"), {
    document: { documentElement },
    location: { hash: "" },
    localStorage: { getItem: key => key === "portfolio.theme" ? "light" : null },
    matchMedia: () => ({ matches: false })
  });
  assert.equal(documentElement.dataset.theme, "dark");
});

test("Cada destino principal tiene su sección y encabezado", () => {
  const nav = html.match(/<nav id="navigation"[\s\S]*?<\/nav>/)[0];
  const destinations = [...nav.matchAll(/<a [^>]*href="#([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(destinations, ["proyectos", "experiencia", "stack", "contacto"]);
  assert.match(html, /<a class="identity" href="#inicio"/);
  assert.doesNotMatch(html, /<kbd\b|id="keyboard"|class="sidebar"/);
  assert.match(nav, />Herramientas<\/a>/);
  assert.deepEqual([...html.matchAll(/aria-keyshortcuts="(\d)"/g)].map(match => match[1]), ["1", "2", "3", "4", "5"]);
  for (const id of ["inicio", ...destinations]) {
    const section = html.match(new RegExp('<section id="' + id + '"[^>]*aria-labelledby="([^"]+)"'));
    assert.ok(section && html.includes('<h1 id="' + section[1] + '"'), id);
  }
});

test("Contacto invita a escribir y el inicio no incluye un reloj local", () => {
  assert.match(html, /<section id="contacto"[^]*?<p>Para colaborar o conversar sobre un proyecto, escríbeme directamente\.<\/p>/);
  assert.doesNotMatch(html, /local-time/);
  assert.doesNotMatch(read("Code/JS/components/home.js"), /setInterval/);
});

test("Texto, texto secundario y acento superan el contraste AA en ambos temas", () => {
  function luminance(hex) {
    const [r, g, b] = hex.match(/../g).map(channel => {
      const value = parseInt(channel, 16) / 255;
      return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
    });
    return .2126 * r + .7152 * g + .0722 * b;
  }
  const css = read("Code/css/base.css");
  for (const selector of [":root", ':root[data-theme="light"]']) {
    const block = css.split(selector + " {")[1].split("}")[0];
    const tokens = Object.fromEntries([...block.matchAll(/--(\w+): #([\da-f]{6});/gi)].map(([, name, hex]) => [name, luminance(hex)]));
    for (const key of ["text", "muted", "accent"]) {
      const contrast = (Math.max(tokens.bg, tokens[key]) + .05) / (Math.min(tokens.bg, tokens[key]) + .05);
      assert.ok(contrast >= 4.5, selector + " " + key + " " + contrast);
    }
  }
});

test("El catálogo tiene IDs únicos, fichas completas e imágenes locales", () => {
  assert.equal(new Set(projects.map(project => project.id)).size, projects.length);
  for (const project of projects) {
    assert.match(project.id, /^[a-z0-9-]+$/);
    assert.match(project.year, /^\d{4}$/);
    for (const field of ["title", "category", "description", "alt", "technologies", "features"]) {
      assert.ok(project[field].length > 0, project.id + " / " + field);
    }
    assertLocal(project.image);
    assertLocal(project.cover || `assets/previews/${project.id}.webp`);
    assert.equal(new URL(project.url).protocol, "https:");
    if (project.repository) assert.equal(new URL(project.repository).hostname, "github.com");
  }
});

test("Cada ficha incluye R una sola vez y no repite herramientas", () => {
  for (const { id, technologies } of projects) {
    assert.ok(technologies.includes("R"), id);
    assert.equal(new Set(technologies).size, technologies.length, id);
  }
});

test("Las capturas adaptables tienen sus variantes WebP y reservan la proporción original", () => {
  for (const { id, image, imageSize, cover } of projects) {
    if (!imageSize) continue;
    for (const prefix of ["560/", "", "1120/", "1600/"]) assertLocal(`assets/previews/${prefix}${id}.webp`);
    if (cover) {
      for (const width of [560, 880]) assertLocal(`assets/covers/${width}/${id}.webp`);
    }
    assertLocal(`assets/${cover ? "covers" : "previews"}/176/${id}.webp`);
    if (image.endsWith(".png")) {
      const png = fs.readFileSync(path.join(root, image));
      assert.deepEqual([...imageSize], [png.readUInt32BE(16), png.readUInt32BE(20)], id);
    }
  }
});

test("El recorte de cada documento queda dentro de su captura", () => {
  const documents = projects.filter(project => project.documentCrop);
  assert.ok(documents.length);
  for (const { id, imageSize, documentCrop: [left, width] } of documents) {
    assert.ok(imageSize && left >= 0 && width > 0 && left + width <= imageSize[0], id);
  }
});

test("El encuadre móvil de cada captura queda dentro de la imagen", () => {
  const cropped = projects.filter(project => project.mobileCrop);
  assert.ok(cropped.length);
  for (const { id, imageSize, documentCrop, mobileCrop: [left, top, width] } of cropped) {
    // La ficha móvil muestra las capturas en proporción 5:4.
    assert.ok(imageSize && !documentCrop && left >= 0 && top >= 0 && width > 0, id);
    assert.ok(left + width <= imageSize[0] && top + width * 4 / 5 <= imageSize[1], id);
  }
});

test("El carrusel respeta las prioridades y los empates sin reordenar el catálogo", () => {
  const order = vm.runInNewContext(read("Code/JS/components/carousel.js") + "\norderFeaturedProjects");
  const items = [{ orden: null }, { id: "a", orden: 2 }, {}, { orden: 1 }, { id: "b", orden: 2 }];
  const original = [...items];
  assert.deepEqual(Array.from(order(items)), [original[3], original[1], original[4], original[0], original[2]]);
  assert.deepEqual(items, original);
  assert.deepEqual(Array.from(order([{ id: "a" }, { id: "b" }])), [{ id: "a" }, { id: "b" }]);
});

test("Las búsquedas ignoran mayúsculas y tildes y reconocen la tecnología R", () => {
  const results = text => projects.filter(project => matchesProject(project, text));
  assert.ok(results("INDIGENAS").some(item => item.id === "comunidades"));
  assert.ok(results("   LeafLet  ").some(item => item.id === "biodiversidad"));
  const ownProjects = projects.filter(item => item.category === "Proyectos propios");
  assert.ok(ownProjects.length > 0);
  assert.deepEqual(results("PROPIOS"), ownProjects);
  assert.ok(results("r").length > 0);
  assert.ok(results("r").every(project => project.technologies.includes("R")));
  assert.equal(results("").length, projects.length);
  assert.equal(results("zzzzzzzzz").length, 0);
});

test("El perfil, las redes y los datos estructurados son coherentes", () => {
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.ok(schema.sameAs.includes(contact.github) && schema.sameAs.includes(contact.linkedin));
});

test("Herramientas organiza el contenido sin duplicados y enlaza ejemplos del catálogo", () => {
  const expected = [
    "R", "dplyr", "tidyr", "sf", "raster", "stringr", "Python", "pandas", "GeoPandas", "SQL",
    "Plotly", "Dash", "Dash Leaflet", "Shiny", "Leaflet", "Chart.js", "Git", "Docker",
    "JavaScript", "HTML", "CSS", "LaTeX", "Microsoft Office", "PostgreSQL", "AWS", "Canva", "Quarto"
  ];
  const names = Array.from(skillGroups).flatMap(group => group.tools.map(tool => tool.name));
  assert.deepEqual(names.sort(), expected.sort());
  assert.equal(new Set(skillGroups.map(group => group.label)).size, skillGroups.length);
  for (const group of skillGroups) {
    assert.ok(group.label && group.title && group.tools.length);
    for (const tool of group.tools) {
      assert.ok(tool.role.trim() && tool.description.trim(), tool.name);
      const connections = group.featured ? tool.libraries : tool.related;
      assert.ok(connections.length, tool.name);
      for (const name of connections) assert.ok(name !== tool.name && names.includes(name), name);
      const tag = tool.projectTag || tool.name;
      const tagged = projects.filter(item => item.technologies.includes(tag));
      for (const id of tool.examples || []) assert.ok(tagged.some(item => item.id === id), id);
      if (group.featured) {
        assert.equal(new Set(tool.examples).size, 3);
      }
      if (group.featured || tagged.length > 3) {
        assert.deepEqual(projects.filter(item => matchesProject(item, tag)), tagged);
      }
    }
  }
  const r = skillGroups.find(group => group.featured).tools.find(tool => tool.name === "R");
  assert.deepEqual([...r.libraries].sort(), ["dplyr", "tidyr", "stringr", "sf", "raster", "Shiny", "Leaflet"].sort());
});

test("Cada herramienta tiene un gráfico local y los SVG son autónomos", () => {
  for (const { name, logo } of skillGroups.flatMap(group => group.tools)) {
    assert.match(logo, /^[a-z0-9-]+\.(svg|png)$/, name);
    const file = `assets/stack/${logo}`;
    assertLocal(file);
    if (logo.endsWith(".svg")) {
      const svg = read(file);
      assert.match(svg, /<svg\b[^>]*\bviewBox=/, name);
      assert.doesNotMatch(svg, /<(?:script|image|foreignObject)\b|\bhref=["'](?!#)|@import/i, name);
    }
  }
});

test("Al compartir el enlace se usan el título de la pestaña y la foto del CV", () => {
  const meta = Object.fromEntries(
    Array.from(html.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]*)"/g), ([, key, value]) => [key, value])
  );
  const title = html.match(/<title>([^<]+)<\/title>/)[1];
  const photo = "assets/foto-cv-preview.jpg";
  assertLocal(photo);
  for (const prefix of ["og", "twitter"]) {
    assert.equal(meta[prefix + ":title"], title);
    assert.equal(meta[prefix + ":image"], new URL(photo, meta["og:url"]).href);
  }
});

test("Sobre mí permite ampliar el retrato y el pie permite contactar y descargar el CV", () => {
  const about = html.match(/<section [^>]*aria-labelledby="about-title"[\s\S]*?<\/section>/)[0];
  const portrait = about.match(/<button\b[^>]*aria-haspopup="dialog"[^>]*>\s*<img [^>]+>/)?.[0];
  assert.ok(portrait);
  assert.match(portrait, /alt="[^"]*Eduardo Alanís García[^"]*"/);
  assert.match(portrait, /data-full="assets\/Foto_CV\.png"/);

  const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)[0];
  assert.doesNotMatch(footer, /Pachuca,\s*Hidalgo/);
  assert.equal(footer.match(/href="#contacto"/g)?.length, 1);
  assert.match(footer, /<a\b[^>]*href="#contacto"[^>]*>\s*Contáctame\s*<\/a>[\s\S]*?id="social-links"[\s\S]*?\bdownload\b/);
  assert.doesNotMatch(footer, /mailto:|data-email|@/);
  const download = footer.match(/<a [^>]*\bdownload\b[^>]*>[\s\S]*?<\/a>/)[0];
  assert.match(download, /href="assets\/[^"]+\.pdf"/);
  assert.equal(download.replace(/<[^>]+>/g, "").trim(), "Descargar mi CV");
});

test("La trayectoria tiene periodos, instituciones y actividades complementarias", () => {
  assert.deepEqual(new Set(milestones.map(item => item.type)), new Set(["Experiencia", "Formación"]));
  for (const item of milestones) {
    assert.ok(item.title && item.start && item.institution);
    if (item.end !== undefined) assert.match(item.end, /\d{4}$/);
    if (item.license) assert.match(item.license, /^\d+$/);
  }
  assert.ok(academicActivities.length > 0);
  for (const item of academicActivities) {
    assert.ok(item.title && item.period);
    assert.ok((item.institution && item.location) || item.description, item.title);
  }
});

test("WhatsApp usa la hora local del remitente y conserva las dos líneas del mensaje", () => {
  for (const [time, greeting] of [
    ["00:00", "buenas noches"], ["05:59", "buenas noches"],
    ["06:00", "buenos días"], ["11:59", "buenos días"],
    ["12:00", "buenas tardes"], ["17:59", "buenas tardes"],
    ["18:00", "buenas noches"], ["23:59", "buenas noches"]
  ]) {
    const now = new Date(`2026-12-21T${time}:00`);
    const url = new URL(createWhatsAppLink(contact, now));
    assert.equal(url.origin, "https://wa.me");
    assert.equal(url.pathname, "/" + contact.phone.replace(/\D/g, ""));
    assert.equal(url.searchParams.get("text"), `Hola, ${greeting}.\nMe interesaría…`, time);
  }
});

test("Gmail abre la redacción con un único destinatario y conserva los alias", () => {
  for (const email of [contact.email, "hola+web@example.com"]) {
    const url = new URL(createGmailLink(email));
    assert.equal(url.origin, "https://mail.google.com");
    assert.equal(url.pathname, "/mail/");
    assert.equal(url.searchParams.get("view"), "cm");
    assert.equal(url.searchParams.get("fs"), "1");
    assert.deepEqual(url.searchParams.getAll("to"), [email]);
  }
});

test("El formulario prepara el asunto y el mensaje en Gmail sin añadir destinatarios", () => {
  const data = { name: "Ángela & Sol", email: "hola+web@example.com", message: "¿Mapas?\n#1 &cc=prueba@example.com" };
  const draft = createDraft(contact.email, data);
  const url = new URL(draft.href);
  assert.equal(url.origin + url.pathname, "https://mail.google.com/mail/");
  assert.equal(url.searchParams.get("view"), "cm");
  assert.deepEqual(url.searchParams.getAll("to"), [contact.email]);
  assert.equal(url.searchParams.has("cc"), false);
  assert.equal(url.searchParams.get("su"), "Contacto desde el portafolio · " + data.name);
  assert.equal(draft.body, [data.message, "", data.name, data.email].join("\r\n"));
  assert.equal(url.searchParams.get("body"), draft.body);
});

test("El borrador mailto conserva los alias, el asunto y los saltos CRLF sin añadir destinatarios", () => {
  const recipient = "contacto+web@example.com";
  const data = {
    name: "Ángela & Sol",
    email: "hola+mapas@example.com",
    message: "¿Mapas al 100%?\n#1 &cc=otro@example.com\r\nR + SQL &bcc=copia@example.com"
  };
  const { mailto } = createDraft(recipient, data);
  assert.equal(typeof mailto, "string");
  const url = new URL(mailto);
  assert.equal(url.protocol, "mailto:");
  assert.equal(decodeURIComponent(url.pathname), recipient);
  assert.equal(url.hash, "");
  assert.deepEqual([...url.searchParams.keys()].sort(), ["body", "subject"]);
  assert.equal(url.searchParams.get("subject"), "Contacto desde el portafolio · " + data.name);
  assert.equal(url.searchParams.get("body"), [
    "¿Mapas al 100%?", "#1 &cc=otro@example.com", "R + SQL &bcc=copia@example.com", "", data.name, data.email
  ].join("\r\n"));
});

test("El contenido solo se oculta para animarlo cuando el motor está activo", () => {
  assert.ok(files.includes("Code/vendor/scrollcraft/LICENSE"));
  assert.ok(scripts.indexOf("Code/vendor/scrollcraft/scrollcraft.js") < scripts.indexOf("Code/JS/motion.js"));
  assert.ok(!/<html[^>]*data-motion/.test(html));
  const css = read("Code/css/motion.css").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, selector] of css.matchAll(/([^{}]+)\{[^{}]*\}/g)) {
    assert.match(selector.trim(), /^:root(\[data-motion\]|$)/);
  }
});
