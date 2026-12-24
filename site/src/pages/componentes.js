/**
 * Nostalgia v1 — /componentes (Showcase individual y comparativo de los 13 componentes).
 * Demuestra TODAS las capacidades de Nostalgia, adaptación por ancho de contenedor sin media queries,
 * 8 estados, contratos ARIA verificables y botón global de Bajo consumo / Sin efectos ópticos.
 */

import { LIQUID_GLASS_PRESETS } from "../../lib/src/glass/index.js";
import { BOKEH_MODES } from "../../lib/engines/bokeh/index.js";
import { MATERIAL_CATALOG } from "../../lib/src/helpers/index.js";
import { escapeHtml, getSiteState, subscribeSiteState, updateSiteState } from "../shell.js";
import { mountLiveComponent, SHARED_COMPONENTS_CATALOG } from "../components-kit.js";

export function renderComponentesPage(root) {
  const site = getSiteState();
  const cfg = {
    view: "individual", // "individual" | "comparativa"
    selectedId: location.hash ? location.hash.slice(1) : "navbar",
    containerWidthPx: 680,
    state: "default",
    glassEnabled: true,
    glassPreset: "extra-claro",
    bokehEnabled: true,
    bokehMode: "fondo",
    motionBlurEnabled: true,
    lightPreset: "studio",
    lightIntensity: 0.65,
    materialKind: "papel",
    particleKind: "polvo",
    particlesPaused: false,
  };

  if (!SHARED_COMPONENTS_CATALOG.some((c) => c.id === cfg.selectedId)) {
    cfg.selectedId = "navbar";
  }

  root.innerHTML = `
    <section class="section section-tight">
      <div class="control-row" style="margin-bottom:1.25rem">
        <div>
          <span class="eyebrow">13 componentes compartidos · Contratos ARIA verificados</span>
          <h1 class="nui-fluid-title" style="margin-top:0.45rem">Showcase de los 13 componentes</h1>
          <p class="muted" style="margin:0.35rem 0 0;max-width:66ch">
            Cada componente acepta todas las capacidades de Nostalgia (Pigmento, Serifa, motion, Liquid Glass, Bokeh, luz, materiales y partículas), se adapta al ancho del contenedor sin media queries y mantiene sus contratos ARIA intactos.
          </p>
        </div>
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap">
          <button type="button" class="chip-btn" data-view-mode="individual" aria-pressed="true">Vista individual</button>
          <button type="button" class="chip-btn" data-view-mode="comparativa" aria-pressed="false">Vista comparativa (13)</button>
          <button type="button" class="btn btn-sm" id="cmp-low-power" aria-pressed="${site.lowPower}">
            ${site.lowPower ? "Reactivar efectos ópticos" : "Bajo consumo / Sin efectos ópticos"}
          </button>
        </div>
      </div>

      <!-- Barra de capacidades compartidas para probar en tiempo real -->
      <div class="control-group" style="margin-bottom:1.25rem">
        <div class="camera-controls-grid">
          <label class="field-label">
            <span>Estado universal</span>
            <select id="cmp-state" class="field-select">
              ${["default", "hover", "active", "focus-visible", "disabled", "loading", "error", "empty"]
                .map((s) => `<option value="${s}">${s}</option>`)
                .join("")}
            </select>
          </label>
          <label class="field-label">
            <span>Liquid Glass (24 acabados)</span>
            <select id="cmp-glass" class="field-select">
              <option value="off">Sin cristal</option>
              ${LIQUID_GLASS_PRESETS.map(
                (g) => `<option value="${g.id}" ${g.id === cfg.glassPreset ? "selected" : ""}>${g.label}</option>`,
              ).join("")}
            </select>
          </label>
          <label class="field-label">
            <span>Bokeh (lente)</span>
            <select id="cmp-bokeh" class="field-select">
              <option value="off">Sin bokeh</option>
              ${BOKEH_MODES.map(
                (b) => `<option value="${b.id}" ${b.id === cfg.bokehMode ? "selected" : ""}>${b.label}</option>`,
              ).join("")}
            </select>
          </label>
          <label class="field-label">
            <span>bakedLight</span>
            <select id="cmp-light" class="field-select">
              ${["none", "studio", "fresnel", "dispersion", "diffraction", "interference", "caustics", "bloom", "ao"]
                .map((l) => `<option value="${l}" ${l === cfg.lightPreset ? "selected" : ""}>${l}</option>`)
                .join("")}
            </select>
          </label>
          <label class="field-label">
            <span>materialSurface</span>
            <select id="cmp-mat" class="field-select">
              <option value="none">Ninguno</option>
              ${MATERIAL_CATALOG.map(
                (m) => `<option value="${m.id}" ${m.id === cfg.materialKind ? "selected" : ""}>${m.label}</option>`,
              ).join("")}
            </select>
          </label>
          <label class="field-label">
            <span>particleSheet</span>
            <select id="cmp-part" class="field-select">
              ${["none", "polvo", "burbujas", "nieve", "polen"]
                .map((p) => `<option value="${p}" ${p === cfg.particleKind ? "selected" : ""}>${p}</option>`)
                .join("")}
            </select>
          </label>
        </div>
        <div class="control-row">
          <label class="field-label" style="flex:1;min-width:15rem">
            <span>Simulador de ancho de contenedor sin media queries (<span id="cmp-width-out">680</span>px)</span>
            <input id="cmp-width" type="range" min="300" max="920" step="10" value="680" />
          </label>
          <button type="button" class="btn btn-sm" id="cmp-mb" aria-pressed="true">Motion blur velocidad: ON</button>
        </div>
      </div>

      <div id="cmp-body"></div>
    </section>
  `;

  let cleanups = [];
  const bodyHost = root.querySelector("#cmp-body");

  function clearCleanups() {
    for (const fn of cleanups) fn();
    cleanups = [];
  }

  function renderView() {
    clearCleanups();
    const st = getSiteState();
    const lpBtn = root.querySelector("#cmp-low-power");
    if (lpBtn) {
      lpBtn.setAttribute("aria-pressed", String(st.lowPower));
      lpBtn.textContent = st.lowPower ? "Reactivar efectos ópticos" : "Bajo consumo / Sin efectos ópticos";
    }

    if (cfg.view === "individual") {
      const current = SHARED_COMPONENTS_CATALOG.find((c) => c.id === cfg.selectedId) ?? SHARED_COMPONENTS_CATALOG[0];
      bodyHost.innerHTML = `
        <div style="display:grid;gap:1.25rem">
          <div class="chip-grid" role="tablist" aria-label="Seleccionar componente">
            ${SHARED_COMPONENTS_CATALOG.map(
              (c) => `
              <button type="button" role="tab" aria-selected="${c.id === current.id}" class="chip-btn" data-select-comp="${c.id}" aria-pressed="${c.id === current.id}">
                ${c.num} · ${c.name}
              </button>`,
            ).join("")}
          </div>

          <article class="surface-panel" style="display:grid;gap:1rem">
            <div class="control-row">
              <div>
                <span class="flow-index">${current.num} · COMPONENTE COMPARTIDO</span>
                <h2 style="margin-top:0.2rem;font-size:1.45rem">${current.name}</h2>
                <p class="muted" style="margin:0.25rem 0 0;font-size:0.9rem">${current.summary}</p>
              </div>
              <div class="chip-grid" aria-label="Contrato ARIA verificado">
                ${current.aria.map((a) => `<span class="nui-badge">${escapeHtml(a)}</span>`).join("")}
              </div>
            </div>

            <div class="stage-backdrop" style="min-height:19rem;justify-items:center">
              <div id="cmp-single-mount" style="width:min(100%,${cfg.containerWidthPx}px);transition:width 140ms ease"></div>
            </div>

            <div class="control-row mono muted" style="font-size:0.76rem">
              <span>Capacidades activas: Pigmento (${st.mode}) · Serifa (${st.seedFont}) · Liquid Glass (${cfg.glassEnabled ? cfg.glassPreset : "off"}) · Bokeh (${cfg.bokehEnabled ? cfg.bokehMode : "off"}) · Luz (${cfg.lightPreset}) · Material (${cfg.materialKind}) · Partículas (${cfg.particleKind})</span>
              <span>Bajo consumo: ${st.lowPower ? "ACTIVO" : "desactivado"}</span>
            </div>
          </article>
        </div>
      `;

      bodyHost.querySelectorAll("[data-select-comp]").forEach((btn) => {
        btn.addEventListener("click", () => {
          cfg.selectedId = btn.getAttribute("data-select-comp");
          history.replaceState(null, "", `#${cfg.selectedId}`);
          renderView();
        });
      });

      const mountEl = bodyHost.querySelector("#cmp-single-mount");
      cleanups.push(
        mountLiveComponent(mountEl, current.id, {
          ...cfg,
          lowPower: st.lowPower,
        }),
      );
    } else {
      bodyHost.innerHTML = `
        <div class="card-grid">
          ${SHARED_COMPONENTS_CATALOG.map(
            (c) => `
            <article id="${c.id}" class="surface-panel" style="display:grid;gap:0.75rem">
              <div class="control-row">
                <div>
                  <span class="flow-index">${c.num}</span>
                  <h2 style="font-size:1.1rem">${c.name}</h2>
                </div>
                <button type="button" class="btn btn-sm" data-inspect-comp="${c.id}">Inspeccionar</button>
              </div>
              <div class="stage-backdrop" style="min-height:11.5rem;padding:0.85rem">
                <div data-comp-slot="${c.id}" style="width:100%"></div>
              </div>
              <div class="chip-grid">
                ${c.aria.map((a) => `<span class="nui-badge" style="font-size:0.68rem">${escapeHtml(a)}</span>`).join("")}
              </div>
            </article>`,
          ).join("")}
        </div>
      `;

      bodyHost.querySelectorAll("[data-inspect-comp]").forEach((btn) => {
        btn.addEventListener("click", () => {
          cfg.selectedId = btn.getAttribute("data-inspect-comp");
          cfg.view = "individual";
          root.querySelectorAll("[data-view-mode]").forEach((b) =>
            b.setAttribute("aria-pressed", String(b.getAttribute("data-view-mode") === "individual")),
          );
          renderView();
        });
      });

      // En vista comparativa de 13 componentes, aplicamos presupuesto GPU inteligente:
      // todos reciben CSS/Pigmento/Serifa/luz/material/partículas/glass-fallback sin saturar 13 SVG filters a la vez
      SHARED_COMPONENTS_CATALOG.forEach((c) => {
        const slot = bodyHost.querySelector(`[data-comp-slot="${c.id}"]`);
        if (slot) {
          cleanups.push(
            mountLiveComponent(slot, c.id, {
              ...cfg,
              lowPower: st.lowPower,
            }),
          );
        }
      });
    }
  }

  root.querySelectorAll("[data-view-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      cfg.view = btn.getAttribute("data-view-mode");
      root.querySelectorAll("[data-view-mode]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn)),
      );
      renderView();
    });
  });

  root.querySelector("#cmp-low-power").addEventListener("click", () => {
    updateSiteState({ lowPower: !getSiteState().lowPower });
  });
  root.querySelector("#cmp-state").addEventListener("change", (e) => {
    cfg.state = e.target.value;
    renderView();
  });
  root.querySelector("#cmp-glass").addEventListener("change", (e) => {
    cfg.glassEnabled = e.target.value !== "off";
    if (cfg.glassEnabled) cfg.glassPreset = e.target.value;
    renderView();
  });
  root.querySelector("#cmp-bokeh").addEventListener("change", (e) => {
    cfg.bokehEnabled = e.target.value !== "off";
    if (cfg.bokehEnabled) cfg.bokehMode = e.target.value;
    renderView();
  });
  root.querySelector("#cmp-light").addEventListener("change", (e) => {
    cfg.lightPreset = e.target.value;
    renderView();
  });
  root.querySelector("#cmp-mat").addEventListener("change", (e) => {
    cfg.materialKind = e.target.value;
    renderView();
  });
  root.querySelector("#cmp-part").addEventListener("change", (e) => {
    cfg.particleKind = e.target.value;
    renderView();
  });
  root.querySelector("#cmp-width").addEventListener("input", (e) => {
    cfg.containerWidthPx = Number(e.target.value);
    root.querySelector("#cmp-width-out").textContent = e.target.value;
    const single = root.querySelector("#cmp-single-mount");
    if (single) single.style.width = `min(100%, ${cfg.containerWidthPx}px)`;
  });
  root.querySelector("#cmp-mb").addEventListener("click", (e) => {
    cfg.motionBlurEnabled = !cfg.motionBlurEnabled;
    e.currentTarget.setAttribute("aria-pressed", String(cfg.motionBlurEnabled));
    e.currentTarget.textContent = cfg.motionBlurEnabled ? "Motion blur velocidad: ON" : "Motion blur velocidad: OFF";
    renderView();
  });

  subscribeSiteState(() => renderView());
  renderView();
}
