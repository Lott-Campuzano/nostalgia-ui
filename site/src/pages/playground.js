/**
 * Nostalgia v1 — /playground (Laboratorio unificado en vivo).
 * Prueba simultánea de Pigmento (Material You Expressive multi-semilla + WCAG/APCA),
 * Serifa (1 semilla), 24 acabados editables de Liquid Glass, Bokeh, motion blur,
 * bakedLight, materialSurface, particleSheet, los 13 componentes, exportación CSS/JSON
 * y toggle global de Bajo consumo / Sin efectos ópticos.
 */

import {
  exportPigmentoCss,
  generateMaterialExpressiveTheme,
} from "../../lib/engines/pigmento/index.js";
import {
  resolveSerifaFromSeed,
  SERIFA_FONT_GRAPH,
} from "../../lib/selectors/serifa/index.js";
import {
  getGlassFinishSpec,
  LIQUID_GLASS_PRESETS,
} from "../../lib/src/glass/index.js";
import { BOKEH_MODES } from "../../lib/engines/bokeh/index.js";
import {
  MATERIAL_CATALOG,
} from "../../lib/src/helpers/index.js";
import {
  getSiteState,
  subscribeSiteState,
  updateSiteState,
} from "../shell.js";
import {
  mountLiveComponent,
  SHARED_COMPONENTS_CATALOG,
} from "../components-kit.js";

export function renderPlaygroundPage(root) {
  const site = getSiteState();
  const lab = {
    componentId: "surface-card",
    state: "default",
    glassEnabled: true,
    glassPreset: "extra-claro",
    glassOverrides: {},
    bokehEnabled: true,
    bokehMode: "fondo",
    bokehAperture: 1.8,
    bokehFocalPlane: 0.45,
    bokehFocalBand: 0.38,
    bokehFalloff: 1.25,
    motionBlurEnabled: true,
    lightPreset: "studio",
    lightIntensity: 0.7,
    lightChannels: {},
    materialKind: "papel",
    materialGrain: 0.4,
    materialRoughness: 0.65,
    materialMoisture: 0,
    particleKind: "polvo",
    particleDensity: 0.5,
    particleSpeed: 1,
    particlesPaused: false,
    exportFormat: "css",
  };

  root.innerHTML = `
    <section class="section section-tight">
      <div class="control-row" style="margin-bottom:1.25rem">
        <div>
          <span class="eyebrow">Playground interactivo</span>
          <h1 class="nui-fluid-title" style="margin-top:0.45rem">Laboratorio unificado de Nostalgia</h1>
          <p class="muted" style="margin:0.3rem 0 0;max-width:62ch">
            Combina colores acentuados en Pigmento, una fuente semilla en Serifa, los 24 acabados de Liquid Glass, Bokeh, luz, materiales y partículas sobre cualquiera de los 13 componentes.
          </p>
        </div>
        <button type="button" class="btn" id="pg-low-power" aria-pressed="${site.lowPower}">
          ${site.lowPower ? "Reactivar efectos ópticos" : "Bajo consumo / Sin efectos ópticos"}
        </button>
      </div>

      <div class="studio-split">
        <!-- Escenario principal (<NostalgiaStage />) -->
        <div style="display:grid;gap:1rem">
          <section class="surface-panel" aria-label="NostalgiaStage — Escenario en vivo" style="padding:0">
            <header style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.5rem;padding:0.75rem 1rem;border-bottom:1px solid var(--nui-border)">
              <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap">
                <strong style="font-size:0.9rem">NostalgiaStage</strong>
                <span id="pg-fps" class="mono muted" style="font-size:0.76rem">60 FPS · GPU balanced</span>
              </div>
              <div style="display:flex;gap:0.45rem;flex-wrap:wrap;align-items:center">
                <label class="sr-only" for="pg-target-select">Componente en escena</label>
                <select id="pg-target-select" class="field-select" style="width:auto;min-width:11rem">
                  ${SHARED_COMPONENTS_CATALOG.map(
                    (c) => `<option value="${c.id}">${c.num} · ${c.name}</option>`,
                  ).join("")}
                </select>
                <label class="sr-only" for="pg-state-select">Estado del componente</label>
                <select id="pg-state-select" class="field-select" style="width:auto">
                  ${["default", "hover", "active", "focus-visible", "disabled", "loading", "error", "empty"]
                    .map((s) => `<option value="${s}">Estado: ${s}</option>`)
                    .join("")}
                </select>
              </div>
            </header>
            <div class="stage-backdrop" style="border:0;border-radius:0;min-height:23rem">
              <div id="pg-live-mount" style="width:min(100%,30rem)"></div>
            </div>
          </section>

          <!-- Matriz WCAG / APCA + Escala 12 pasos + 5 acentos -->
          <section class="control-group" aria-label="PigmentoStudio — Salida reactiva">
            <div class="control-row">
              <strong>Pigmento · Material You Expressive (<span id="pg-mode-readout">${site.mode}</span>)</strong>
              <div style="display:flex;gap:0.4rem">
                <button type="button" class="btn btn-sm" id="pg-toggle-mode">Alternar Claro / Oscuro</button>
              </div>
            </div>
            <div id="pg-five-accents" class="swatch-row-5"></div>
            <div id="pg-scale-12" class="swatch-row-12"></div>
            <div style="overflow-x:auto">
              <table class="audit-table">
                <thead>
                  <tr><th>Par semántico</th><th>WCAG</th><th>APCA |Lc|</th><th>Estado</th></tr>
                </thead>
                <tbody id="pg-audit-body"></tbody>
              </table>
            </div>
          </section>

          <!-- Exportador CSS / JSON -->
          <section class="control-group" aria-label="Exportador de tokens">
            <div class="control-row">
              <strong>Exportar configuración</strong>
              <div style="display:flex;gap:0.4rem">
                <button type="button" class="chip-btn" data-export-tab="css" aria-pressed="true">CSS Custom Properties</button>
                <button type="button" class="chip-btn" data-export-tab="json" aria-pressed="false">JSON</button>
                <button type="button" class="btn btn-sm btn-accent" id="pg-copy-export">Copiar</button>
              </div>
            </div>
            <pre id="pg-export-code" class="code-block" style="max-height:16rem"></pre>
          </section>
        </div>

        <!-- Panel de controles de los 7 estudios -->
        <div style="display:grid;gap:1rem">
          <!-- 1. Pigmento -->
          <div class="control-group">
            <div class="control-row">
              <strong>1. Pigmento (1–5 colores acentuados)</strong>
              <button type="button" class="btn btn-sm" id="pg-add-accent">+ Añadir acento</button>
            </div>
            <div id="pg-accent-inputs" style="display:flex;flex-wrap:wrap;gap:0.45rem"></div>
            <div class="chip-grid" id="pg-variant-chips">
              ${["expressive", "tonal-spot", "vibrant", "neutral", "fidelity"]
                .map(
                  (v) =>
                    `<button type="button" class="chip-btn" data-pg-variant="${v}" aria-pressed="${site.variant === v}">${v}</button>`,
                )
                .join("")}
            </div>
            <div class="chip-grid" id="pg-contrast-chips">
              ${["standard", "medium", "high"]
                .map(
                  (c) =>
                    `<button type="button" class="chip-btn mono" data-pg-contrast="${c}" aria-pressed="${site.contrast === c}">Contraste: ${c}</button>`,
                )
                .join("")}
            </div>
          </div>

          <!-- 2. Serifa -->
          <div class="control-group">
            <strong>2. Serifa (1 fuente semilla → máx. 3 familias)</strong>
            <label class="field-label">
              <span>Fuente semilla</span>
              <select id="pg-serifa-select" class="field-select">
                ${SERIFA_FONT_GRAPH.map(
                  (f) =>
                    `<option value="${f.family}" ${f.family === site.seedFont ? "selected" : ""}>${f.family} (${f.category} · x-h ${f.metrics.xHeight.toFixed(2)})</option>`,
                ).join("")}
              </select>
            </label>
            <div id="pg-serifa-meta" class="mono muted" style="font-size:0.76rem"></div>
          </div>

          <!-- 3. Liquid Glass (24 acabados) -->
          <div class="control-group">
            <div class="control-row">
              <strong>3. Liquid Glass (24 acabados editables)</strong>
              <button type="button" class="btn btn-sm" id="pg-glass-toggle" aria-pressed="true">Cristal: ON</button>
            </div>
            <label class="field-label">
              <span>Acabado</span>
              <select id="pg-glass-preset" class="field-select">
                ${LIQUID_GLASS_PRESETS.map(
                  (g, idx) => `<option value="${g.id}">${String(idx + 1).padStart(2, "0")} · ${g.label} (IOR ${g.ior})</option>`,
                ).join("")}
              </select>
            </label>
            <div class="camera-controls-grid">
              <label class="field-label"><span>IOR (<span id="pg-glass-ior-out">1.52</span>)</span><input id="pg-glass-ior" type="range" min="1.25" max="1.72" step="0.01" value="1.52" /></label>
              <label class="field-label"><span>Blur (<span id="pg-glass-blur-out">4</span>px)</span><input id="pg-glass-blur" type="range" min="0" max="34" step="1" value="4" /></label>
              <label class="field-label"><span>Radio (<span id="pg-glass-rad-out">20</span>px)</span><input id="pg-glass-rad" type="range" min="4" max="44" step="1" value="20" /></label>
              <label class="field-label"><span>Borde (<span id="pg-glass-border-out">55</span>%)</span><input id="pg-glass-border" type="range" min="10" max="95" step="5" value="55" /></label>
            </div>
          </div>

          <!-- 4. Bokeh & Motion Blur -->
          <div class="control-group">
            <div class="control-row">
              <strong>4. Bokeh (lente) y Movimiento (motion blur)</strong>
              <div style="display:flex;gap:0.35rem">
                <button type="button" class="btn btn-sm" id="pg-bokeh-toggle" aria-pressed="true">Bokeh: ON</button>
                <button type="button" class="btn btn-sm" id="pg-mb-toggle" aria-pressed="true">Motion Blur: ON</button>
              </div>
            </div>
            <div class="chip-grid">
              ${BOKEH_MODES.map(
                (m) =>
                  `<button type="button" class="chip-btn" data-pg-bokeh-mode="${m.id}" aria-pressed="${m.id === lab.bokehMode}">${m.label}</button>`,
              ).join("")}
            </div>
            <div class="camera-controls-grid">
              <label class="field-label"><span>Apertura (<span id="pg-bokeh-ap-out">f/1.8</span>)</span><input id="pg-bokeh-ap" type="range" min="1.2" max="16" step="0.2" value="1.8" /></label>
              <label class="field-label"><span>Plano focal (<span id="pg-bokeh-fp-out">45</span>%)</span><input id="pg-bokeh-fp" type="range" min="10" max="90" step="2" value="45" /></label>
            </div>
          </div>

          <!-- 5. Luz, Materiales y Partículas -->
          <div class="control-group">
            <strong>5. bakedLight, materialSurface y particleSheet</strong>
            <div class="camera-controls-grid">
              <label class="field-label">
                <span>Luz (bakedLight)</span>
                <select id="pg-light-preset" class="field-select">
                  ${["none", "studio", "fresnel", "refraction", "dispersion", "diffraction", "interference", "caustics", "bloom", "ao"]
                    .map((p) => `<option value="${p}" ${p === lab.lightPreset ? "selected" : ""}>${p}</option>`)
                    .join("")}
                </select>
              </label>
              <label class="field-label">
                <span>Material (materialSurface)</span>
                <select id="pg-mat-kind" class="field-select">
                  <option value="none">Ninguno</option>
                  ${MATERIAL_CATALOG.map(
                    (m) => `<option value="${m.id}" ${m.id === lab.materialKind ? "selected" : ""}>${m.label}</option>`,
                  ).join("")}
                </select>
              </label>
              <label class="field-label">
                <span>Partículas (particleSheet)</span>
                <select id="pg-part-kind" class="field-select">
                  ${["none", "polvo", "burbujas", "nieve", "polen"]
                    .map((p) => `<option value="${p}" ${p === lab.particleKind ? "selected" : ""}>${p}</option>`)
                    .join("")}
                </select>
              </label>
              <label class="field-label">
                <span>Intensidad luz (<span id="pg-light-int-out">70</span>%)</span>
                <input id="pg-light-int" type="range" min="0" max="1" step="0.05" value="0.7" />
              </label>
            </div>
            <div class="control-row">
              <button type="button" class="btn btn-sm" id="pg-part-pause" aria-pressed="false">Pausar partículas</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  let cleanupMount = null;
  const stageHost = root.querySelector("#pg-live-mount");

  function syncPigmentoUi(st) {
    const theme = generateMaterialExpressiveTheme({
      accents: st.accents,
      variant: st.variant,
      contrast: st.contrast,
    });
    const pal = st.mode === "dark" ? theme.dark : theme.light;
    const audit = st.mode === "dark" ? theme.audit.dark : theme.audit.light;

    root.querySelector("#pg-mode-readout").textContent = st.mode === "dark" ? "oscuro" : "claro";

    const inputsHost = root.querySelector("#pg-accent-inputs");
    inputsHost.innerHTML = st.accents
      .map(
        (hex, i) => `
      <div class="accent-dot-picker">
        <input type="color" value="${hex}" data-seed-idx="${i}" aria-label="Color acento ${i + 1}" />
        <span>${hex}</span>
        ${
          st.accents.length > 1
            ? `<button type="button" data-del-seed="${i}" aria-label="Quitar acento ${i + 1}" style="border:0;background:transparent;color:inherit;cursor:pointer;min-width:28px;min-height:28px">×</button>`
            : ""
        }
      </div>`,
      )
      .join("");

    inputsHost.querySelectorAll("[data-seed-idx]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const idx = Number(inp.getAttribute("data-seed-idx"));
        const next = [...getSiteState().accents];
        next[idx] = inp.value;
        updateSiteState({ accents: next });
      });
    });
    inputsHost.querySelectorAll("[data-del-seed]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-del-seed"));
        const next = getSiteState().accents.filter((_, i) => i !== idx);
        updateSiteState({ accents: next });
      });
    });

    root.querySelector("#pg-five-accents").innerHTML = pal.accents
      .map((hex, i) => `<div class="swatch-chip"><div class="swatch-fill" style="background:${hex}"></div>A${i + 1} ${hex}</div>`)
      .join("");

    root.querySelector("#pg-scale-12").innerHTML = pal.scale12
      .map((s) => `<div class="swatch-chip" title="${s.role}: ${s.hex}"><div class="swatch-fill" style="background:${s.hex};height:1.45rem"></div>${s.step}</div>`)
      .join("");

    root.querySelector("#pg-audit-body").innerHTML = audit
      .map(
        (row) => `
      <tr>
        <td>${row.label}</td>
        <td class="mono">${row.result.wcagRatio}:1</td>
        <td class="mono">${row.result.apcaAbs}</td>
        <td class="mono">${row.passes ? "✓ AA+APCA" : "! Ajustar"}</td>
      </tr>`,
      )
      .join("");

    const serifa = resolveSerifaFromSeed(st.seedFont);
    root.querySelector("#pg-serifa-meta").textContent =
      `data-font-preset="${serifa.presetId}" · Display: ${serifa.fonts[0]} · UI: ${serifa.fonts[1]} · Mono: ${serifa.fonts[2]} · Afinidad ${serifa.compatibilityScore}/100`;

    const exportCode = root.querySelector("#pg-export-code");
    if (lab.exportFormat === "css") {
      exportCode.textContent = exportPigmentoCss(theme);
    } else {
      exportCode.textContent = JSON.stringify(
        {
          pigmento: { accents: st.accents, variant: st.variant, contrast: st.contrast, mode: st.mode },
          serifa: { seedFont: st.seedFont, resolvedFonts: serifa.fonts, presetId: serifa.presetId },
          glass: { enabled: lab.glassEnabled, preset: lab.glassPreset, overrides: lab.glassOverrides },
          bokeh: { enabled: lab.bokehEnabled, mode: lab.bokehMode, aperture: lab.bokehAperture, focalPlane: lab.bokehFocalPlane },
          light: { preset: lab.lightPreset, intensity: lab.lightIntensity },
          material: { kind: lab.materialKind },
          particles: { kind: lab.particleKind, paused: lab.particlesPaused },
          lowPower: st.lowPower,
        },
        null,
        2,
      );
    }
  }

  function remountStage() {
    const st = getSiteState();
    cleanupMount?.();
    cleanupMount = mountLiveComponent(stageHost, lab.componentId, {
      ...lab,
      lowPower: st.lowPower,
    });
    syncPigmentoUi(st);
    const lpBtn = root.querySelector("#pg-low-power");
    if (lpBtn) {
      lpBtn.setAttribute("aria-pressed", String(st.lowPower));
      lpBtn.textContent = st.lowPower ? "Reactivar efectos ópticos" : "Bajo consumo / Sin efectos ópticos";
    }
  }

  // Enlaces de eventos
  root.querySelector("#pg-low-power").addEventListener("click", () => {
    updateSiteState({ lowPower: !getSiteState().lowPower });
  });
  root.querySelector("#pg-toggle-mode").addEventListener("click", () => {
    const st = getSiteState();
    updateSiteState({ mode: st.mode === "light" ? "dark" : "light" });
  });
  root.querySelector("#pg-add-accent").addEventListener("click", () => {
    const st = getSiteState();
    if (st.accents.length >= 5) return;
    const extras = ["#e11d48", "#0d9488", "#d97706", "#7c3aed", "#2563eb"];
    updateSiteState({ accents: [...st.accents, extras[st.accents.length % extras.length]] });
  });
  root.querySelectorAll("[data-pg-variant]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const v = btn.getAttribute("data-pg-variant");
      updateSiteState({ variant: v });
      root.querySelectorAll("[data-pg-variant]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn)),
      );
    });
  });
  root.querySelectorAll("[data-pg-contrast]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const c = btn.getAttribute("data-pg-contrast");
      updateSiteState({ contrast: c });
      root.querySelectorAll("[data-pg-contrast]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn)),
      );
    });
  });
  root.querySelector("#pg-serifa-select").addEventListener("change", (e) => {
    updateSiteState({ seedFont: e.target.value });
  });
  root.querySelector("#pg-target-select").addEventListener("change", (e) => {
    lab.componentId = e.target.value;
    remountStage();
  });
  root.querySelector("#pg-state-select").addEventListener("change", (e) => {
    lab.state = e.target.value;
    remountStage();
  });

  // Liquid Glass
  root.querySelector("#pg-glass-toggle").addEventListener("click", (e) => {
    lab.glassEnabled = !lab.glassEnabled;
    e.currentTarget.setAttribute("aria-pressed", String(lab.glassEnabled));
    e.currentTarget.textContent = lab.glassEnabled ? "Cristal: ON" : "Cristal: OFF";
    remountStage();
  });
  root.querySelector("#pg-glass-preset").addEventListener("change", (e) => {
    lab.glassPreset = e.target.value;
    lab.glassOverrides = {};
    const spec = getGlassFinishSpec(lab.glassPreset);
    root.querySelector("#pg-glass-ior").value = spec.ior;
    root.querySelector("#pg-glass-ior-out").textContent = spec.ior.toFixed(2);
    root.querySelector("#pg-glass-blur").value = spec.blurPx;
    root.querySelector("#pg-glass-blur-out").textContent = spec.blurPx;
    root.querySelector("#pg-glass-rad").value = spec.radiusPx;
    root.querySelector("#pg-glass-rad-out").textContent = spec.radiusPx;
    root.querySelector("#pg-glass-border").value = Math.round(spec.borderAlpha * 100);
    root.querySelector("#pg-glass-border-out").textContent = Math.round(spec.borderAlpha * 100);
    remountStage();
  });
  root.querySelector("#pg-glass-ior").addEventListener("input", (e) => {
    lab.glassOverrides.ior = Number(e.target.value);
    root.querySelector("#pg-glass-ior-out").textContent = lab.glassOverrides.ior.toFixed(2);
    remountStage();
  });
  root.querySelector("#pg-glass-blur").addEventListener("input", (e) => {
    lab.glassOverrides.blurPx = Number(e.target.value);
    root.querySelector("#pg-glass-blur-out").textContent = e.target.value;
    remountStage();
  });
  root.querySelector("#pg-glass-rad").addEventListener("input", (e) => {
    lab.glassOverrides.radiusPx = Number(e.target.value);
    root.querySelector("#pg-glass-rad-out").textContent = e.target.value;
    remountStage();
  });
  root.querySelector("#pg-glass-border").addEventListener("input", (e) => {
    lab.glassOverrides.borderAlpha = Number(e.target.value) / 100;
    root.querySelector("#pg-glass-border-out").textContent = e.target.value;
    remountStage();
  });

  // Bokeh & Motion Blur
  root.querySelector("#pg-bokeh-toggle").addEventListener("click", (e) => {
    lab.bokehEnabled = !lab.bokehEnabled;
    e.currentTarget.setAttribute("aria-pressed", String(lab.bokehEnabled));
    e.currentTarget.textContent = lab.bokehEnabled ? "Bokeh: ON" : "Bokeh: OFF";
    remountStage();
  });
  root.querySelector("#pg-mb-toggle").addEventListener("click", (e) => {
    lab.motionBlurEnabled = !lab.motionBlurEnabled;
    e.currentTarget.setAttribute("aria-pressed", String(lab.motionBlurEnabled));
    e.currentTarget.textContent = lab.motionBlurEnabled ? "Motion Blur: ON" : "Motion Blur: OFF";
    remountStage();
  });
  root.querySelectorAll("[data-pg-bokeh-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      lab.bokehMode = btn.getAttribute("data-pg-bokeh-mode");
      lab.bokehEnabled = true;
      root.querySelectorAll("[data-pg-bokeh-mode]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn)),
      );
      remountStage();
    });
  });
  root.querySelector("#pg-bokeh-ap").addEventListener("input", (e) => {
    lab.bokehAperture = Number(e.target.value);
    root.querySelector("#pg-bokeh-ap-out").textContent = `f/${lab.bokehAperture.toFixed(1)}`;
    remountStage();
  });
  root.querySelector("#pg-bokeh-fp").addEventListener("input", (e) => {
    lab.bokehFocalPlane = Number(e.target.value) / 100;
    root.querySelector("#pg-bokeh-fp-out").textContent = e.target.value;
    remountStage();
  });

  // Luz, materiales y partículas
  root.querySelector("#pg-light-preset").addEventListener("change", (e) => {
    lab.lightPreset = e.target.value;
    remountStage();
  });
  root.querySelector("#pg-light-int").addEventListener("input", (e) => {
    lab.lightIntensity = Number(e.target.value);
    root.querySelector("#pg-light-int-out").textContent = Math.round(lab.lightIntensity * 100);
    remountStage();
  });
  root.querySelector("#pg-mat-kind").addEventListener("change", (e) => {
    lab.materialKind = e.target.value;
    remountStage();
  });
  root.querySelector("#pg-part-kind").addEventListener("change", (e) => {
    lab.particleKind = e.target.value;
    remountStage();
  });
  root.querySelector("#pg-part-pause").addEventListener("click", (e) => {
    lab.particlesPaused = !lab.particlesPaused;
    e.currentTarget.setAttribute("aria-pressed", String(lab.particlesPaused));
    e.currentTarget.textContent = lab.particlesPaused ? "Reanudar partículas" : "Pausar partículas";
    remountStage();
  });

  // Export tabs
  root.querySelectorAll("[data-export-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      lab.exportFormat = btn.getAttribute("data-export-tab");
      root.querySelectorAll("[data-export-tab]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn)),
      );
      syncPigmentoUi(getSiteState());
    });
  });
  root.querySelector("#pg-copy-export").addEventListener("click", async (e) => {
    const text = root.querySelector("#pg-export-code").textContent;
    try {
      await navigator.clipboard.writeText(text);
      e.currentTarget.textContent = "Copiado";
      setTimeout(() => {
        e.currentTarget.textContent = "Copiar";
      }, 1500);
    } catch {}
  });

  // Telemetría FPS ligera en NostalgiaStage
  let frames = 0;
  let last = performance.now();
  const fpsEl = root.querySelector("#pg-fps");
  const loopFps = (now) => {
    frames += 1;
    if (now - last >= 900) {
      const st = getSiteState();
      const fps = Math.round((frames * 1000) / (now - last));
      if (fpsEl) {
        fpsEl.textContent = st.lowPower
          ? "Bajo consumo · Sin efectos ópticos"
          : `${fps} FPS · GPU balanced`;
      }
      frames = 0;
      last = now;
    }
    requestAnimationFrame(loopFps);
  };
  requestAnimationFrame(loopFps);

  subscribeSiteState(() => remountStage());
  remountStage();
}
