const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const projects = require("../Code/data/projects.js");

const source = ["data/profile.js", "JS/shared.js", "JS/project-view.js"]
  .map(file => fs.readFileSync(path.join(__dirname, "../Code", file), "utf8"))
  .join("\n");
const projectView = vm.runInNewContext(source + "\nprojectView");

test("Cada enlace abre su ficha y permite recorrer el catálogo en ambos sentidos", () => {
  const items = Object.freeze([...projects]);
  const total = items.length;
  for (const [index, project] of items.entries()) {
    const hash = projectView.href(project);
    assert.equal(hash, "#proyectos/" + project.id);
    const route = projectView.resolve(hash, items);
    assert.equal(route.project, project);
    assert.equal(route.index, index);
    assert.equal(route.total, total);
    assert.equal(route.next, items[(index + 1) % total]);
    assert.equal(route.previous, items[(index + total - 1) % total]);
  }
});

test("La ficha vuelve a su sección de origen y los enlaces directos llevan al catálogo", () => {
  const hash = projectView.href(projects[0]);
  for (const [section, href, label] of [
    ["#inicio", "#inicio", "Volver al inicio"],
    ["#proyectos", "#proyectos", "Volver al catálogo"],
    ["#stack", "#stack", "Volver a herramientas"],
    [undefined, "#proyectos", "Volver al catálogo"],
    ["#otro", "#proyectos", "Volver al catálogo"]
  ]) {
    const { back } = projectView.resolve(hash, projects, section);
    assert.equal(back.href, href);
    assert.equal(back.label, label);
  }
});

test("Anterior y siguiente recorren solo los resultados de categoría y búsqueda", () => {
  const matches = vm.runInNewContext(source + "\nmatchesProject");
  const results = projects.filter(item => item.category === "Mapas" && matches(item, "R"));
  assert.ok(results.length > 1 && results.length < projects.length);
  const first = projectView.resolve(projectView.href(results[0]), results);
  const last = projectView.resolve(projectView.href(results.at(-1)), results);
  assert.equal(first.previous, last.project);
  assert.equal(first.next, results[1]);
  assert.equal(last.next, first.project);
  assert.equal(last.total, results.length);
});

test("Una ficha sin otros proyectos no enlaza consigo misma", () => {
  const project = projects[0];
  const route = projectView.resolve(projectView.href(project), [project]);
  assert.equal(route.project, project);
  assert.equal(route.next, null);
  assert.equal(route.previous, null);
});

test("Las rutas ajenas, incompletas o sin proyecto disponible no abren fichas", () => {
  for (const hash of ["#inicio", "#proyectos", "#proyectos/", "#proyectos/desconocido"]) {
    assert.equal(projectView.resolve(hash, projects), null, hash);
  }
  assert.equal(projectView.resolve(projectView.href(projects[0]), []), null);
});
