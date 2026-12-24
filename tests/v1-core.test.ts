/**
 * Suite de pruebas v1 — Núcleo de Nostalgia:
 * - Pigmento × Material You Expressive (1 y múltiples semillas, claro/oscuro reactivo, 12 pasos, 5 acentos, WCAG/APCA)
 * - Serifa (grafo desde 1 semilla, máx. 3 familias, cero Helvetica, data-font-preset neutro)
 * - Liquid Glass (24 acabados editables + overrides + liquid-glass.js intacto)
 * - Bokeh (óptica de lente pura, cero motion blur, apertura y bajo consumo)
 * - Motion (resortes y velocity motion blur direccional)
 * - Helpers (bakedLight, materialSurface incluyendo alias concrete/cuckret, particleSheet)
 * - Independencia total (cero menciones a aplicaciones externas ni motores retirados)
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  bakedLight,
  BOKEH_MODES,
  buildReactiveCssVariables,
  computeEffectiveBokehRadius,
  computeVelocityMotionBlur,
  DEFAULT_BOKEH_CONFIG,
  exportPigmentoCss,
  generateMaterialExpressiveTheme,
  getGlassFinishSpec,
  LIQUID_GLASS_PRESETS,
  MATERIAL_CATALOG,
  materialSurface,
  NOSTALGIA_SPRINGS,
  particleSheet,
  resolveMaterialKind,
  resolveSerifaFromSeed,
} from "../src/index.ts";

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

console.log("=== Nostalgia v1 Core — Pruebas de Motores, Helpers e Independencia ===\n");

test("1. Pigmento (Material You Expressive) genera claro/oscuro reactivos desde 1 y múltiples acentos con WCAG/APCA", () => {
  const extremeSeeds = [
    ["#facc15"], // amarillo brillante difícil
    ["#22d3ee", "#e11d48"], // multi-semilla neón
    ["#1e293b", "#15803d", "#7c3aed"], // 3 semillas oscuras
    ["#3b5bdb"],
  ];

  for (const seeds of extremeSeeds) {
    const theme = generateMaterialExpressiveTheme({
      accents: seeds,
      variant: "expressive",
      contrast: "standard",
    });
    assert.equal(theme.light.scale12.length, 12);
    assert.equal(theme.dark.scale12.length, 12);
    assert.equal(theme.light.accents.length, 5);
    assert.equal(theme.dark.accents.length, 5);
    assert.equal(theme.audit.allPass, true, `Falla WCAG/APCA para semillas ${seeds.join(",")}`);

    const lightCss = buildReactiveCssVariables(theme, "light");
    const darkCss = buildReactiveCssVariables(theme, "dark");
    assert.ok(lightCss.vars["--pigmento-surface-container"]);
    assert.ok(darkCss.vars["--nui-accent"]);
    assert.ok(!("--ipod-shell" in lightCss.vars), "No deben existir variables --ipod-*");
  }

  const highContrast = generateMaterialExpressiveTheme({
    accents: ["#3b5bdb"],
    contrast: "high",
  });
  assert.equal(highContrast.audit.allPass, true);
  assert.ok(exportPigmentoCss(highContrast).includes('[data-mode="dark"]'));
});

test("2. Serifa autocompleta máx. 3 familias desde 1 semilla, calcula métricas y bloquea Helvetica", () => {
  const fromSerif = resolveSerifaFromSeed("Fraunces");
  assert.equal(fromSerif.fonts.length, 3);
  assert.equal(fromSerif.roles.display.family, "Fraunces");
  assert.ok(fromSerif.metricCompensationCss.includes("size-adjust"));

  const fromCustom = resolveSerifaFromSeed("Literata Serif");
  assert.equal(fromCustom.fonts.length, 3);
  assert.equal(fromCustom.seedKnown, false);

  assert.throws(() => resolveSerifaFromSeed("Helvetica Neue"), /prohibida/i);
});

test("3. Liquid Glass expone exactamente 24 acabados editables y overrides en vivo", () => {
  assert.equal(LIQUID_GLASS_PRESETS.length, 24);
  const edited = getGlassFinishSpec("diacroico", { ior: 1.69, blurPx: 14, radiusPx: 28 });
  assert.equal(edited.id, "diacroico");
  assert.equal(edited.ior, 1.69);
  assert.equal(edited.blurPx, 14);
  assert.equal(edited.radiusPx, 28);
  assert.ok(fs.existsSync(path.join(ROOT, "src/liquid-glass.js")));
});

test("4. Bokeh es estrictamente óptico (cero motion blur) y respeta f-stop y bajo consumo", () => {
  assert.ok(BOKEH_MODES.every((m) => (m.id as string) !== "movimiento"));
  const wideOpen = computeEffectiveBokehRadius({ ...DEFAULT_BOKEH_CONFIG, enabled: true, aperture: 1.2 });
  const stoppedDown = computeEffectiveBokehRadius({ ...DEFAULT_BOKEH_CONFIG, enabled: true, aperture: 16 });
  assert.ok(wideOpen > stoppedDown, "f/1.2 debe producir mayor desenfoque que f/16");
  assert.equal(
    computeEffectiveBokehRadius({ ...DEFAULT_BOKEH_CONFIG, enabled: true, lowPower: true }),
    0,
  );
});

test("5. Motion calcula velocity motion blur anisotrópico y apaga en lowPower / reducedMotion", () => {
  assert.ok(NOSTALGIA_SPRINGS.tactile.type === "spring");
  const fastX = computeVelocityMotionBlur(900, 0, { lowPower: false, reducedMotion: false });
  assert.equal(fastX.active, true);
  assert.ok(fastX.blurX > 0 && fastX.blurY === 0);

  const reduced = computeVelocityMotionBlur(900, 300, { reducedMotion: true });
  assert.equal(reduced.active, false);
  assert.equal(reduced.svgStdDeviation, "0 0");
});

test("6. Helpers bakedLight, materialSurface (concrete/cuckret) y particleSheet degradan en lowPower", () => {
  const light = bakedLight("window-sun", 0.85);
  assert.equal(light.active, true);
  assert.ok(light.channels.caustics > 0);
  assert.equal(bakedLight("window-sun", 0.85, { lowPower: true }).active, false);

  assert.equal(resolveMaterialKind("cuckret"), "concreto");
  assert.equal(resolveMaterialKind("concrete"), "concreto");
  assert.ok(MATERIAL_CATALOG.length >= 9);
  const concrete = materialSurface("cuckret", { moisture: 0.4, lightAngle: -20 });
  const cachedConcrete = materialSurface("concreto", { moisture: 0.4, lightAngle: -20 });
  assert.equal(concrete.cacheKey, cachedConcrete.cacheKey);
  assert.equal(materialSurface("estuco", { lowPower: true }).active, false);

  const bubbles = particleSheet("burbujas", { density: 0.7, speed: 1.4 });
  assert.equal(bubbles.active, true);
  assert.ok(bubbles.count > 10);
  assert.equal(particleSheet("burbujas", { lowPower: true }).active, false);
});

test("7. Repositorio independiente: cero rastros de proyectos externos ni motores retirados", () => {
  const dirsToScan = ["src", "engines", "selectors", "packages", "site", "forks", "docs"];
  const forbidden = /freq[uü]encia|behemoth|--fq-|--ipod-/i;

  function scanDir(relDir: string) {
    const abs = path.join(ROOT, relDir);
    if (!fs.existsSync(abs)) return;
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      const full = path.join(abs, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "node_modules") continue;
        scanDir(path.relative(ROOT, full));
      } else if (/\.(ts|tsx|js|mjs|css|html|md|json)$/.test(entry.name)) {
        const text = fs.readFileSync(full, "utf8");
        assert.ok(!forbidden.test(text), `Referencia heredada encontrada en ${path.relative(ROOT, full)}`);
      }
    }
  }

  for (const dir of dirsToScan) scanDir(dir);
  for (const rootFile of ["README.md", "LICENSE", "package.json"]) {
    const text = fs.readFileSync(path.join(ROOT, rootFile), "utf8");
    assert.ok(!forbidden.test(text), `Referencia heredada encontrada en ${rootFile}`);
  }
  assert.equal(fs.existsSync(path.join(ROOT, "engines/audaz")), false);
  assert.equal(fs.existsSync(path.join(ROOT, "engines/fractal")), false);
  assert.equal(fs.existsSync(path.join(ROOT, "engines/tailwind")), false);
});

console.log(`\nResumen v1-core: ${passed} pruebas aprobadas.`);
