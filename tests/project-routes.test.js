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
