const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../Code/JS/components/project-slides.js"), "utf8");
const projectSwipeRelease = vm.runInNewContext(source + "\nprojectSwipeRelease");
const shouldAdvanceProject = (samples, width) => projectSwipeRelease(samples, width).advance;

test("Un gesto corto y rápido cambia de ficha en ambos sentidos", () => {
  for (const sign of [-1, 1]) {
    const start = { dx: 0, time: 0 };
    assert.ok(shouldAdvanceProject([start, { dx: 48 * sign, time: 70 }], 400));
    assert.ok(!shouldAdvanceProject([start, { dx: 48 * sign, time: 150 }], 400));
    assert.ok(!shouldAdvanceProject([start, { dx: 12 * sign, time: 10 }], 400));
    assert.ok(shouldAdvanceProject([start, { dx: 100 * sign, time: 600 }], 400));
  }
});

test("Cuenta el impulso final, incluso tras un inicio lento, una pausa o un retroceso", () => {
  const slow = [{ dx: 0, time: 0 }, { dx: -20, time: 300 }, { dx: -65, time: 355 }];
  assert.ok(shouldAdvanceProject(slow, 400));
  assert.ok(!shouldAdvanceProject([...slow, { dx: -65, time: 500 }], 400));
  assert.ok(!shouldAdvanceProject([...slow, { dx: -55, time: 365 }], 400));
});

test("A igual distancia, la animación se acorta con la velocidad al soltar en ambos sentidos", () => {
  for (const dx of [-120, 120]) {
    const start = { dx: 0, time: 0 };
    const duration = time => projectSwipeRelease([start, { dx, time }], 400).duration;
    assert.equal(Math.round(duration(300)), 252);
    assert.ok(duration(300) > duration(100));
    assert.ok(duration(100) > duration(50));
    assert.ok(duration(50) > duration(20));
    assert.ok(duration(0) >= 80);
  }
});

test("Un impulso al final acelera el cambio, pero si se hace una pausa se recupera la duración normal", () => {
  const samples = [{ dx: 0, time: 0 }, { dx: 70, time: 410 }, { dx: 120, time: 455 }];
  const fast = projectSwipeRelease(samples, 400);
  const paused = projectSwipeRelease([...samples, { dx: 120, time: 600 }], 400);
  assert.ok(fast.advance && paused.advance);
  assert.ok(fast.duration < paused.duration);
  assert.equal(Math.round(paused.duration), 252);
});
