/**
 * Nostalgia v1 — /demos/arquitectura-acabados (Guía de materiales para arquitectura).
 * Catálogo interactivo: estuco, concreto / concrete (incluido alias de búsqueda `cuckret`),
 * mármol, yeso, ladrillo, madera y vidrio arquitectónico.
 * Permite alternar iluminación rasante/cenital, ángulo de incidencia, humedad, rugosidad,
 * AO en juntas y comparador lado a lado con notas técnicas + Bajo consumo.
 */

import {
  bakedLight,
  MATERIAL_CATALOG,
  materialSurface,
} from "../../lib/src/helpers/index.js";
import { getSiteState, subscribeSiteState, updateSiteState } from "../shell.js";

const ARCH_MATERIALS = MATERIAL_CATALOG.filter(
  (m) => m.category === "arquitectura" || m.category === "organico" || m.category === "vidrio",
);

export function renderDemoArquitecturaPage(root) {
  const site = getSiteState();
  const state = {
    query: "",
    matA: "concreto",
    matB: "estuco",
    lighting: "rasante", // "rasante" | "cenital"
    lightAngle: -20,
    moisture: 0.15,
    roughnessOffset: 0,
    jointAo: 0.6,
  };

  root.innerHTML = `
    <section class="section section-tight">
      <div class="control-row" style="margin-bottom:1.1rem">
        <div>
          <span class="eyebrow">DEMO 03 · MATERIALES PARA ARQUITECTURA</span>
          <h1 class="nui-fluid-title" style="margin-top:0.4rem">Guía de acabados arquitectónicos</h1>
          <p class="muted" style="margin:0.3rem 0 0;max-width:64ch">
            Inspecciona y compara estuco, concreto (concrete / cuckret), mármol, yeso, ladrillo, madera y vidrio arquitectónico bajo iluminación rasante o cenital, humedad y oclusión ambiental en juntas.
          </p>
        </div>
        <button type="button" class="btn btn-sm" id="arch-low-power" aria-pressed="${site.lowPower}">
          ${site.lowPower ? "Reactivar efectos ópticos" : "Bajo consumo / Sin efectos ópticos"}
        </button>
      </div>

      <!-- Barra de búsqueda y controles de iluminación física -->
      <div class="control-group" style="margin-bottom:1.2rem">
        <div class="camera-controls-grid">
          <label class="field-label">
            <span>Buscar acabado (ej. estuco, concrete, cuckret, mármol…)</span>
            <input id="arch-search" class="field-input" type="search" placeholder="Buscar material o alias…" />
          </label>
          <div class="field-label">
            <span>Tipo de iluminación</span>
            <div style="display:flex;gap:0.4rem">
              <button type="button" class="chip-btn" data-arch-light="rasante" aria-pressed="true" style="flex:1">Luz rasante</button>
              <button type="button" class="chip-btn" data-arch-light="cenital" aria-pressed="false" style="flex:1">Luz cenital</button>
            </div>
          </div>
          <label class="field-label">
            <span>Ángulo de incidencia (<span id="arch-angle-out">-20°</span>)</span>
            <input id="arch-angle" type="range" min="-80" max="80" step="2" value="-20" />
          </label>
          <label class="field-label">
            <span>Humedad (<span id="arch-moist-out">15</span>%)</span>
            <input id="arch-moist" type="range" min="0" max="100" value="15" />
          </label>
          <label class="field-label">
            <span>Ajuste rugosidad (<span id="arch-rough-out">0</span>%)</span>
            <input id="arch-rough" type="range" min="-35" max="35" value="0" />
          </label>
          <label class="field-label">
            <span>AO en juntas (<span id="arch-ao-out">60</span>%)</span>
            <input id="arch-ao" type="range" min="0" max="100" value="60" />
          </label>
        </div>
        <div id="arch-catalog-chips" class="chip-grid" aria-label="Acabados filtrados"></div>
      </div>

      <!-- Comparador lado a lado A vs B -->
      <div class="studio-split">
        <article class="surface-panel" style="display:grid;gap:0.85rem">
          <div class="control-row">
            <strong>Muestra A</strong>
            <select id="arch-select-a" class="field-select" style="width:auto">
              ${ARCH_MATERIALS.map((m) => `<option value="${m.id}" ${m.id === state.matA ? "selected" : ""}>${m.label}</option>`).join("")}
            </select>
          </div>
          <div id="arch-stage-a" class="arch-sample-stage"></div>
          <div id="arch-notes-a" style="font-size:0.84rem"></div>
        </article>

        <article class="surface-panel" style="display:grid;gap:0.85rem">
          <div class="control-row">
            <strong>Muestra B (Comparador)</strong>
            <select id="arch-select-b" class="field-select" style="width:auto">
              ${ARCH_MATERIALS.map((m) => `<option value="${m.id}" ${m.id === state.matB ? "selected" : ""}>${m.label}</option>`).join("")}
            </select>
          </div>
          <div id="arch-stage-b" class="arch-sample-stage"></div>
          <div id="arch-notes-b" style="font-size:0.84rem"></div>
        </article>
      </div>
    </section>
  `;

  function renderSample(stageEl, notesEl, matId) {
    const st = getSiteState();
    const meta = ARCH_MATERIALS.find((m) => m.id === matId) ?? ARCH_MATERIALS[0];
    const tint = st.mode === "dark" ? meta.defaultTintDark : meta.defaultTintLight;
    const roughness = Math.max(0.05, Math.min(0.98, meta.defaultRoughness + state.roughnessOffset));
    const effectiveAngle = state.lighting === "cenital" ? 82 : state.lightAngle;

    const surface = materialSurface(meta.id, {
      tint,
      grain: meta.defaultGrain,
      roughness,
      moisture: state.moisture,
      lightAngle: effectiveAngle,
      jointAo: state.jointAo,
      lowPower: st.lowPower,
    });

    const light = bakedLight("architectural", state.lighting === "rasante" ? 0.85 : 0.45, {
      fresnel: meta.id === "vidrio-arquitectonico" ? 0.85 : surface.specularFactor * 0.7,
      ao: state.jointAo,
      angleDeg: effectiveAngle,
      lowPower: st.lowPower,
    });

    Object.assign(stageEl.style, {
      backgroundColor: tint,
      backgroundImage: surface.style.backgroundImage,
      backgroundSize: surface.style.backgroundSize ?? "auto",
      backgroundRepeat: surface.style.backgroundRepeat ?? "repeat",
      boxShadow: light.active ? light.boxShadow : "none",
    });

    const aliasBadge =
      meta.id === "concreto" ? "concrete · cuckret" : meta.aliases.slice(0, 2).join(" · ");

    stageEl.innerHTML = `
      <div class="arch-sample-label">
        <div>
          <strong style="display:block;font-family:var(--nui-font-display)">${meta.label}</strong>
          <span class="mono muted" style="font-size:0.7rem">${aliasBadge}</span>
        </div>
        <span class="nui-badge">${st.lowPower ? "Sólido" : `Rug. ${surface.effectiveRoughness}`}</span>
      </div>
    `;

    notesEl.innerHTML = `
      <dl style="display:grid;grid-template-columns:auto 1fr;gap:0.35rem 0.75rem;margin:0">
        <dt class="mono muted">Iluminación</dt>
        <dd style="margin:0">${state.lighting === "rasante" ? `Rasante (${effectiveAngle}°)` : "Cenital (82°)"} · Especular ${surface.specularFactor}</dd>
        <dt class="mono muted">Absorción</dt>
        <dd style="margin:0">${meta.absorption}</dd>
        <dt class="mono muted">Reflectancia</dt>
        <dd style="margin:0">${meta.reflectanceRange}</dd>
        <dt class="mono muted">Uso técnico</dt>
        <dd style="margin:0">${meta.recommendedUse}</dd>
        <dt class="mono muted">Mapa PBR CC0</dt>
        <dd style="margin:0"><a href="${meta.cc0Reference.url}" target="_blank" rel="noreferrer noopener">${meta.cc0Reference.source} (CC0 1.0)</a></dd>
      </dl>
    `;
  }

  function renderAll() {
    const st = getSiteState();
    const lpBtn = root.querySelector("#arch-low-power");
    if (lpBtn) {
      lpBtn.setAttribute("aria-pressed", String(st.lowPower));
      lpBtn.textContent = st.lowPower ? "Reactivar efectos ópticos" : "Bajo consumo / Sin efectos ópticos";
    }

    const q = state.query.trim().toLowerCase();
    const filtered = ARCH_MATERIALS.filter(
      (m) =>
        !q ||
        m.id.includes(q) ||
        m.label.toLowerCase().includes(q) ||
        m.aliases.some((a) => a.includes(q)),
    );

    const chipsHost = root.querySelector("#arch-catalog-chips");
    chipsHost.innerHTML = filtered.length
      ? filtered
          .map(
            (m) => `
          <button type="button" class="chip-btn" data-pick-mat="${m.id}" aria-pressed="${m.id === state.matA}">
            ${m.label}${m.id === "concreto" && q.includes("cuck") ? " (alias: cuckret)" : ""}
          </button>`,
          )
          .join("")
      : `<span class="muted" style="font-size:0.84rem">Sin coincidencias para «${state.query}». Prueba con estuco, concrete, cuckret, mármol, yeso, ladrillo, madera o vidrio.</span>`;

    chipsHost.querySelectorAll("[data-pick-mat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.matA = btn.getAttribute("data-pick-mat");
        root.querySelector("#arch-select-a").value = state.matA;
        renderAll();
      });
    });

    renderSample(root.querySelector("#arch-stage-a"), root.querySelector("#arch-notes-a"), state.matA);
    renderSample(root.querySelector("#arch-stage-b"), root.querySelector("#arch-notes-b"), state.matB);
  }

  root.querySelector("#arch-search").addEventListener("input", (e) => {
    state.query = e.target.value;
    const q = state.query.trim().toLowerCase();
    const match = ARCH_MATERIALS.find(
      (m) => m.id === q || m.aliases.some((a) => a === q || (q.length >= 4 && a.includes(q))),
    );
    if (match) {
      state.matA = match.id;
      root.querySelector("#arch-select-a").value = match.id;
    }
    renderAll();
  });

  root.querySelectorAll("[data-arch-light]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lighting = btn.getAttribute("data-arch-light");
      root.querySelectorAll("[data-arch-light]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn)),
      );
      renderAll();
    });
  });

  root.querySelector("#arch-angle").addEventListener("input", (e) => {
    state.lightAngle = Number(e.target.value);
    root.querySelector("#arch-angle-out").textContent = `${state.lightAngle}°`;
    renderAll();
  });
  root.querySelector("#arch-moist").addEventListener("input", (e) => {
    state.moisture = Number(e.target.value) / 100;
    root.querySelector("#arch-moist-out").textContent = e.target.value;
    renderAll();
  });
  root.querySelector("#arch-rough").addEventListener("input", (e) => {
    state.roughnessOffset = Number(e.target.value) / 100;
    root.querySelector("#arch-rough-out").textContent = `${Number(e.target.value) >= 0 ? "+" : ""}${e.target.value}`;
    renderAll();
  });
  root.querySelector("#arch-ao").addEventListener("input", (e) => {
    state.jointAo = Number(e.target.value) / 100;
    root.querySelector("#arch-ao-out").textContent = e.target.value;
    renderAll();
  });
  root.querySelector("#arch-select-a").addEventListener("change", (e) => {
    state.matA = e.target.value;
    renderAll();
  });
  root.querySelector("#arch-select-b").addEventListener("change", (e) => {
    state.matB = e.target.value;
    renderAll();
  });
  root.querySelector("#arch-low-power").addEventListener("click", () => {
    updateSiteState({ lowPower: !getSiteState().lowPower });
  });

  subscribeSiteState(() => renderAll());
  renderAll();
}
