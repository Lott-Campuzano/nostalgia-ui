/**
 * Suite de pruebas v1 — Sitio web, documentación obligatoria y compilación en `docs/`.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

let passed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    console.error(`  [FAIL] ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

console.log("=== Nostalgia v1 Sitio, Docs y Exports ===\n");

test("1. package.json expone exports limpios de Nostalgia v1", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  assert.equal(pkg.name, "nostalgia");
  assert.equal(pkg.version, "1.0.0");
  for (const key of [".", "./react", "./css", "./pigmento", "./serifa", "./bokeh", "./glass", "./helpers", "./motion"]) {
    assert.ok(pkg.exports[key], `Falta export "${key}" en package.json`);
  }
});

test("2. Las 4 guías técnicas obligatorias existen en docs/ con enlaces oficiales y créditos CC0", () => {
  const requiredDocs = [
    "docs/architecture.md",
    "docs/tokens-and-presets.md",
    "docs/optics-and-helpers.md",
    "docs/accessibility-and-aria.md",
  ];
  for (const rel of requiredDocs) {
    const abs = path.join(ROOT, rel);
    assert.ok(fs.existsSync(abs), `Falta documento ${rel}`);
    assert.ok(fs.readFileSync(abs, "utf8").length > 600, `${rel} está incompleto`);
  }
  const optics = fs.readFileSync(path.join(ROOT, "docs/optics-and-helpers.md"), "utf8");
  assert.ok(optics.includes("Poly Haven") && optics.includes("ambientCG") && optics.includes("TextureCan"));
});

test("3. El build genera todas las rutas web obligatorias y preserva .nojekyll", () => {
  const routes = [
    "docs/index.html",
    "docs/playground/index.html",
    "docs/componentes/index.html",
    "docs/demos/index.html",
    "docs/demos/camara/index.html",
    "docs/demos/optica-vaso/index.html",
    "docs/demos/arquitectura-acabados/index.html",
    "docs/documentacion/index.html",
    "docs/atribuciones/index.html",
    "docs/.nojekyll",
    "docs/lib/src/index.js",
    "docs/lib/src/liquid-glass.js",
    "docs/app/main.js",
  ];
  for (const rel of routes) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Falta artefacto compilado: ${rel}`);
  }
});

test("4. El copywriting humano definido y el botón global de Bajo consumo están presentes en el sitio", () => {
  const homeJs = fs.readFileSync(path.join(ROOT, "site/src/pages/home.js"), "utf8");
  assert.ok(homeJs.includes("Escribe una vez, disfruta en cualquier parte."));
  assert.ok(homeJs.includes("wrench install nostalgia --stack react"));
  assert.ok(homeJs.includes("Arma el producto. Deja los detalles en Nostalgia."));

  for (const file of [
    "site/src/shell.js",
    "site/src/pages/playground.js",
    "site/src/pages/componentes.js",
    "site/src/pages/demo-camara.js",
    "site/src/pages/demo-vaso.js",
    "site/src/pages/demo-arquitectura.js",
  ]) {
    const src = fs.readFileSync(path.join(ROOT, file), "utf8");
    assert.ok(/Bajo consumo/i.test(src), `Falta toggle de Bajo consumo en ${file}`);
  }
});

test("5. Los módulos compilados en docs/lib/src/index.js se importan correctamente en Node", async () => {
  const mod = await import("../docs/lib/src/index.js");
  assert.equal(typeof mod.generateMaterialExpressiveTheme, "function");
  assert.equal(typeof mod.resolveSerifaFromSeed, "function");
  assert.equal(mod.LIQUID_GLASS_PRESETS.length, 24);
  assert.equal(typeof mod.bakedLight, "function");
  assert.equal(typeof mod.materialSurface, "function");
  assert.equal(typeof mod.particleSheet, "function");
});

console.log(`\nResumen v1-components/site: ${passed} pruebas aprobadas.`);
