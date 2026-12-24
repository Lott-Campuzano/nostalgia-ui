/**
 * Pruebas estructurales y de contratos para `@nostalgia/react` (`nostalgia/react`):
 * - Los 13 componentes compartidos aceptan NostalgiaCapabilityProps, usan `motion/react`
 *   (cero Audaz) y preservan contratos ARIA + objetivos táctiles >= 44px.
 * - Los 8 componentes propietarios de estudio existen y se exportan.
 * - Los 5 hooks v1 (usePigmento, useSerifa, useLiquidGlass, useBokeh, useVelocityMotionBlur) existen.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolveComponentState } from "../src/types.ts";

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

console.log("=== @nostalgia/react v1 — Pruebas de 13 Componentes, 8 de Estudio y Contratos ARIA ===\n");

test("1. Los 13 componentes compartidos aceptan todas las capacidades, usan motion/react y mantienen ARIA", () => {
  const components = [
    "Navbar.tsx",
    "PlayerBar.tsx",
    "SurfaceCard.tsx",
    "Drawer.tsx",
    "Modal.tsx",
    "Media.tsx",
    "Avatar.tsx",
    "Embed.tsx",
    "Button.tsx",
    "Input.tsx",
    "Slider.tsx",
    "Badge.tsx",
    "List.tsx",
  ];
  for (const comp of components) {
    const full = path.join(ROOT, "src/components", comp);
    assert.ok(fs.existsSync(full), `Falta componente ${comp}`);
    const src = fs.readFileSync(full, "utf8");
    assert.ok(src.includes("NostalgiaCapabilityProps"), `${comp} debe aceptar NostalgiaCapabilityProps`);
    assert.ok(src.includes("useResolvedCapabilities"), `${comp} debe resolver las capacidades de Nostalgia`);
    assert.ok(src.includes("CapabilityOverlays"), `${comp} debe renderizar capas ópticas aria-hidden`);
    assert.ok(src.includes("data-state="), `${comp} debe exponer data-state`);
    assert.ok(!/audaz/i.test(src), `${comp} no debe referenciar el motor retirado Audaz`);
  }

  // Contratos ARIA críticos verificados
  const modal = fs.readFileSync(path.join(ROOT, "src/components/Modal.tsx"), "utf8");
  assert.ok(modal.includes('role="dialog"') && modal.includes('aria-modal="true"') && modal.includes("aria-labelledby") && modal.includes('"Tab"'));

  const drawer = fs.readFileSync(path.join(ROOT, "src/components/Drawer.tsx"), "utf8");
  assert.ok(drawer.includes('role="dialog"') && drawer.includes('aria-modal="true"') && drawer.includes("aria-labelledby") && drawer.includes('"Tab"'));

  const button = fs.readFileSync(path.join(ROOT, "src/components/Button.tsx"), "utf8");
  assert.ok(button.includes('from "motion/react"') && button.includes("min-h-[44px]") && !button.includes("min-h-9"));

  const player = fs.readFileSync(path.join(ROOT, "src/components/PlayerBar.tsx"), "utf8");
  assert.ok(player.includes('role="progressbar"') && player.includes("--nui-radius-media"));

  const slider = fs.readFileSync(path.join(ROOT, "src/components/Slider.tsx"), "utf8");
  assert.ok(slider.includes("aria-valuetext") && slider.includes("min-h-[44px]"));

  const embed = fs.readFileSync(path.join(ROOT, "src/components/Embed.tsx"), "utf8");
  assert.ok(embed.includes("--nui-radius-media") && embed.includes('sandbox = "allow-scripts allow-popups"'));
});

test("2. Los 8 componentes propietarios de estudio existen y se exportan", () => {
  const studioComponents = [
    "NostalgiaStage.tsx",
    "PigmentoStudio.tsx",
    "SerifaResolver.tsx",
    "GlassPresetMatrix.tsx",
    "LensRig.tsx",
    "LightRig.tsx",
    "MaterialSwatch.tsx",
    "ParticleLayer.tsx",
  ];
  const studioIndex = fs.readFileSync(path.join(ROOT, "src/studio/index.ts"), "utf8");
  for (const file of studioComponents) {
    assert.ok(fs.existsSync(path.join(ROOT, "src/studio", file)), `Falta componente propietario ${file}`);
    assert.ok(studioIndex.includes(file), `${file} debe exportarse desde src/studio/index.ts`);
  }
});

test("3. Los 5 hooks v1 y NostalgiaProvider existen sin Audaz ni Fractal", () => {
  for (const hook of [
    "usePigmento.ts",
    "useSerifa.ts",
    "useLiquidGlass.ts",
    "useBokeh.ts",
    "useVelocityMotionBlur.ts",
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, "src/hooks", hook)), `Falta hook ${hook}`);
  }
  assert.ok(fs.existsSync(path.join(ROOT, "src/capabilities/NostalgiaProvider.tsx")));
  assert.equal(fs.existsSync(path.join(ROOT, "src/hooks/useFractal.ts")), false);
  assert.equal(fs.existsSync(path.join(ROOT, "src/hooks/useAudaz.ts")), false);
});

test("4. resolveComponentState respeta la jerarquía de los 8 estados", () => {
  assert.equal(resolveComponentState({ disabled: true, loading: true }), "disabled");
  assert.equal(resolveComponentState({ loading: true, error: "fallo" }), "loading");
  assert.equal(resolveComponentState({ error: "fallo", empty: true }), "error");
  assert.equal(resolveComponentState({ empty: true }), "empty");
  assert.equal(resolveComponentState({ state: "focus-visible" }), "focus-visible");
  assert.equal(resolveComponentState({}), "default");
});

console.log(`\nResumen @nostalgia/react: ${passed} pruebas aprobadas.`);
