/**
 * Nostalgia v1 — Renderizador vivo de los 13 componentes compartidos en el sitio oficial
 * (usado en /playground y /componentes), conectando TODAS las capacidades reales:
 * Pigmento (Material You Expressive), Serifa, velocity motion blur, Liquid Glass (24 acabados),
 * Bokeh, bakedLight, materialSurface, particleSheet, bajo consumo y verificación ARIA.
 */

import {
  bakedLight,
  materialSurface,
  particleSheet,
} from "../lib/src/helpers/index.js";
import { createLiquidGlassSurface } from "../lib/src/glass/index.js";
import { createBokehController } from "../lib/engines/bokeh/index.js";
import { applyVelocityMotionBlur } from "../lib/src/motion/index.js";
import { escapeHtml } from "./shell.js";

export const SHARED_COMPONENTS_CATALOG = [
  {
    id: "navbar",
    num: "01",
    name: "Navbar",
    summary: "Barra de navegación adaptable sin media queries, con transparencia y enlaces >= 44px.",
    aria: ["<header>", '<nav aria-label>', 'aria-current="page"', "Enlaces >= 44px"],
  },
  {
    id: "player-bar",
    num: "02",
    name: "PlayerBar",
    summary: "Barra multimedia con portada (--nui-radius-media), progreso ARIA y transporte táctil.",
    aria: ['<section aria-label>', 'role="progressbar"', "aria-valuenow", 'aria-pressed'],
  },
  {
    id: "surface-card",
    num: "03",
    name: "SurfaceCard",
    summary: "Contenedor versátil con cabecera, cuerpo y pie que reacciona al ancho de contenedor.",
    aria: ["<article>", "aria-busy", 'role="status"', 'role="alert"'],
  },
  {
    id: "drawer",
    num: "04",
    name: "Drawer",
    summary: "Panel lateral con focus trap real, tecla Escape y retorno de foco al disparador.",
    aria: ['role="dialog"', 'aria-modal="true"', "aria-labelledby", "Focus trap + Escape"],
  },
  {
    id: "modal",
    num: "05",
    name: "Modal",
    summary: "Diálogo centrado con foco gestionado, backdrop accesible y degradación en bajo consumo.",
    aria: ['role="dialog"', 'aria-modal="true"', "aria-labelledby", "Focus trap + Escape"],
  },
  {
    id: "media",
    num: "06",
    name: "Media",
    summary: "Marco visual con relación de aspecto fluida, --nui-radius-media y respaldo de error.",
    aria: ["<figure>", "<figcaption>", "alt descriptivo", "Fallback legible"],
  },
  {
    id: "avatar",
    num: "07",
    name: "Avatar",
    summary: "Identidad visual con iniciales de respaldo, presencia y redondeo sincronizado.",
    aria: ['role="img"', "aria-label con estado", "Punto decorativo aria-hidden"],
  },
  {
    id: "embed",
    num: "08",
    name: "Embed",
    summary: "Contenedor de contenido embebido con validación de protocolo y sandbox seguro.",
    aria: ["<iframe title>", "sandbox estricto", 'role="alert" si URL inválida'],
  },
  {
    id: "button",
    num: "09",
    name: "Button",
    summary: "Acción táctil con variantes M3 (default, accent, tonal, ghost) y área mínima 44×44px.",
    aria: ['<button type="button">', "aria-busy", "min 44×44px en sm/md/lg"],
  },
  {
    id: "input",
    num: "10",
    name: "Input",
    summary: "Campo de texto etiquetado con pistas, validación no dependiente solo del color y 44px.",
    aria: ["<label htmlFor>", "aria-invalid", "aria-describedby", 'role="alert"'],
  },
  {
    id: "slider",
    num: "11",
    name: "Slider",
    summary: "Control de rango continuo con lectura tabular y aria-valuetext.",
    aria: ['type="range"', "aria-valuetext", "Teclado nativo", "Altura >= 44px"],
  },
  {
    id: "badge",
    num: "12",
    name: "Badge",
    summary: "Etiqueta semántica con prefijos no dependientes del color y soporte de live status.",
    aria: ['role="status" opcional', "Prefijos ! / ✓ no cromáticos"],
  },
  {
    id: "list",
    num: "13",
    name: "List",
    summary: "Lista interactiva con navegación por flechas (ArrowUp/ArrowDown) y filas >= 44px.",
    aria: ['<section aria-label>', "<ul>", 'aria-current="true"', "Teclado ↑ / ↓"],
  },
];

function renderInnerMarkup(componentId, state = "default") {
  const disabledAttr = state === "disabled" || state === "loading" ? "disabled" : "";
  const errHtml =
    state === "error"
      ? `<p role="alert" style="margin:0.4rem 0 0;font-size:0.78rem;color:var(--nui-error);font-weight:600">⚠ Error de validación simulado</p>`
      : "";

  switch (componentId) {
    case "navbar":
      return `
        <header data-component="navbar" data-state="${state}" style="width:100%">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.5rem;padding:0.5rem 0.85rem">
            <strong style="font-family:var(--nui-font-display);font-size:1rem">Mi Producto</strong>
            <nav aria-label="Ejemplo de navegación" style="display:flex;gap:0.25rem;flex-wrap:wrap">
              <a href="#ejemplo-inicio" aria-current="page" class="btn btn-sm btn-tonal">Inicio</a>
              <a href="#ejemplo-explorar" class="btn btn-sm btn-ghost">Explorar</a>
              <a href="#ejemplo-ajustes" class="btn btn-sm btn-ghost">Ajustes</a>
            </nav>
            <button type="button" class="btn btn-sm btn-accent" ${disabledAttr}>Acción</button>
          </div>
        </header>`;
    case "player-bar":
      return `
        <section data-component="player-bar" data-state="${state}" aria-label="Reproductor de ejemplo" style="padding:0.9rem;width:100%">
          ${
            state === "empty"
              ? `<p style="text-align:center;font-size:0.85rem;color:var(--nui-fg-muted);margin:0.5rem 0">Sin elemento cargado.</p>`
              : `<div class="nui-adaptive-stack" style="display:flex;align-items:center;justify-content:space-between;gap:0.85rem;flex-wrap:wrap">
                  <div style="display:flex;align-items:center;gap:0.75rem;min-width:0;flex:1">
                    <div class="nui-media" style="width:52px;height:52px;flex-shrink:0;display:grid;place-items:center;background:var(--nui-accent-container);color:var(--nui-on-accent-container);font-family:var(--nui-font-display);font-weight:700">N</div>
                    <div style="min-width:0;flex:1">
                      <strong style="display:block;font-family:var(--nui-font-display);font-size:0.98rem">Sesión de estudio · Pista 04</strong>
                      <span style="display:block;font-size:0.78rem;color:var(--nui-fg-muted)">Audio sin compresión · 02:14 / 04:08</span>
                      <div role="progressbar" aria-label="Progreso" aria-valuemin="0" aria-valuemax="100" aria-valuenow="54" style="margin-top:0.4rem;height:7px;border-radius:999px;background:var(--nui-surface-3);overflow:hidden">
                        <div style="width:54%;height:100%;background:var(--nui-accent)"></div>
                      </div>
                    </div>
                  </div>
                  <div style="display:flex;gap:0.35rem">
                    <button type="button" class="btn btn-sm" aria-label="Anterior" ${disabledAttr}>‹</button>
                    <button type="button" class="btn btn-sm btn-accent" data-demo-play aria-pressed="false" aria-label="Reproducir" ${disabledAttr}>${state === "loading" ? "…" : "▶"}</button>
                    <button type="button" class="btn btn-sm" aria-label="Siguiente" ${disabledAttr}>›</button>
                  </div>
                </div>`
          }
          ${errHtml}
        </section>`;
    case "surface-card":
      return `
        <article data-component="surface-card" data-state="${state}" style="padding:1rem;width:100%">
          <div style="border-bottom:1px solid var(--nui-border);padding-bottom:0.55rem;margin-bottom:0.65rem;display:flex;justify-content:space-between;align-items:center;gap:0.5rem">
            <strong style="font-family:var(--nui-font-display);font-size:1.05rem">Tarjeta adaptable</strong>
            <span class="nui-badge" data-tone="accent">OKLCH</span>
          </div>
          ${
            state === "loading"
              ? `<p role="status" class="muted" style="margin:0">Cargando superficie…</p>`
              : state === "empty"
                ? `<p class="muted" style="margin:0">Sin contenido disponible.</p>`
                : `<p style="margin:0;font-size:0.88rem;color:var(--nui-fg-muted)">Responde automáticamente al espacio de su contenedor, hereda modos claro/oscuro de Pigmento y activa óptica opt-in sin media queries.</p>`
          }
          ${errHtml}
        </article>`;
    case "drawer":
      return `
        <div data-component="drawer" data-state="${state}" style="padding:1rem;width:100%;display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap">
          <div>
            <strong style="display:block;font-family:var(--nui-font-display)">Drawer con focus trap</strong>
            <span style="font-size:0.8rem;color:var(--nui-fg-muted)">Pulsa para abrir el panel lateral real (cierra con Escape).</span>
          </div>
          <button type="button" class="btn btn-accent" data-open-demo-drawer ${disabledAttr}>Abrir Drawer</button>
        </div>`;
    case "modal":
      return `
        <div data-component="modal" data-state="${state}" style="padding:1rem;width:100%;display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap">
          <div>
            <strong style="display:block;font-family:var(--nui-font-display)">Modal accesible</strong>
            <span style="font-size:0.8rem;color:var(--nui-fg-muted)">Incluye role="dialog", aria-modal, focus trap y retorno de foco.</span>
          </div>
          <button type="button" class="btn btn-accent" data-open-demo-modal ${disabledAttr}>Abrir Modal</button>
        </div>`;
    case "media":
      return `
        <figure data-component="media" data-state="${state}" style="margin:0;padding:0.85rem;width:100%">
          <div class="nui-media" style="aspect-ratio:16/9;background:linear-gradient(135deg, var(--pigmento-primary-container), var(--pigmento-tertiary));display:grid;place-items:center;position:relative">
            ${
              state === "empty" || state === "error"
                ? `<span style="font-size:0.82rem;color:var(--nui-fg);background:rgb(var(--nui-surface-rgb)/0.85);padding:0.4rem 0.7rem;border-radius:8px">${state === "error" ? "No se pudo cargar la imagen" : "Sin medio"}</span>`
                : `<svg viewBox="0 0 320 180" role="img" aria-label="Ilustración geométrica de paisaje arquitectónico" style="width:100%;height:100%"><defs><linearGradient id="mgrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="var(--pigmento-primary)"/><stop offset="100%" stop-color="var(--pigmento-tertiary)"/></linearGradient></defs><rect width="320" height="180" fill="url(#mgrad)"/><circle cx="242" cy="54" r="28" fill="rgb(255 255 255 / 0.72)"/><path d="M0 140 L95 72 L185 130 L248 92 L320 148 L320 180 L0 180 Z" fill="rgb(10 14 24 / 0.38)"/></svg>`
            }
          </div>
          <figcaption style="margin-top:0.45rem;font-size:0.78rem;color:var(--nui-fg-muted)">Marco adaptable con --nui-radius-media y contraste protegido.</figcaption>
        </figure>`;
    case "avatar":
      return `
        <div data-component="avatar" data-state="${state}" style="padding:1rem;display:flex;align-items:center;gap:0.85rem;width:100%">
          <span role="img" aria-label="Elena Morales (en línea)" style="position:relative;display:inline-flex;width:54px;height:54px">
            <span class="nui-media" style="width:100%;height:100%;display:grid;place-items:center;background:var(--nui-accent-container);color:var(--nui-on-accent-container);font-family:var(--nui-font-mono);font-weight:700;border:1px solid var(--nui-border)">EM</span>
            <span aria-hidden="true" style="position:absolute;right:-2px;bottom:-2px;width:13px;height:13px;border-radius:999px;background:var(--nui-accent);border:2px solid var(--nui-surface)"></span>
          </span>
          <div>
            <strong style="display:block;font-family:var(--nui-font-display)">Elena Morales</strong>
            <span style="font-size:0.8rem;color:var(--nui-fg-muted)">Arquitectura de sistemas · En línea</span>
          </div>
        </div>`;
    case "embed":
      return `
        <div data-component="embed" data-state="${state}" style="padding:0.85rem;width:100%">
          <div class="nui-media" style="aspect-ratio:16/9;border:1px solid var(--nui-border);background:var(--pigmento-surface-container-high);display:grid;place-items:center;padding:1rem;text-align:center">
            <div role="${state === "error" ? "alert" : "status"}">
              <strong style="display:block;font-family:var(--nui-font-mono);font-size:0.78rem">${
                state === "error"
                  ? "⚠ URL rechazada por política sandbox"
                  : state === "empty"
                    ? "Sin contenido embebido"
                    : 'iframe sandbox="allow-scripts allow-popups"'
              }</strong>
              <span style="font-size:0.78rem;color:var(--nui-fg-muted)">Aislamiento seguro sin combinar allow-same-origin por defecto.</span>
            </div>
          </div>
        </div>`;
    case "button":
      return `
        <div data-component="button" data-state="${state}" style="padding:1rem;display:flex;flex-wrap:wrap;gap:0.55rem;align-items:center;width:100%">
          <button type="button" class="btn btn-accent" ${disabledAttr}>${state === "loading" ? "◌ Guardando…" : "Primario"}</button>
          <button type="button" class="btn btn-tonal" ${disabledAttr}>Tonal M3</button>
          <button type="button" class="btn" ${disabledAttr}>Contorno</button>
          <button type="button" class="btn btn-ghost btn-sm" ${disabledAttr}>Sm (44px)</button>
        </div>`;
    case "input":
      return `
        <div data-component="input" data-state="${state}" style="padding:1rem;width:100%">
          <label class="field-label" for="demo-input-field">
            <span style="font-weight:600">Correo de contacto</span>
            <input id="demo-input-field" class="field-input" type="email" placeholder="hola@ejemplo.dev" ${disabledAttr} ${
              state === "error" ? 'aria-invalid="true"' : ""
            } />
          </label>
          ${errHtml || `<p style="margin:0.35rem 0 0;font-size:0.75rem;color:var(--nui-fg-muted)">Altura táctil mínima 44px y foco visible en todo modo.</p>`}
        </div>`;
    case "slider":
      return `
        <div data-component="slider" data-state="${state}" style="padding:1rem;width:100%">
          <div style="display:flex;justify-content:space-between;font-size:0.8rem">
            <label for="demo-slider-field" style="font-weight:600">Intensidad óptica</label>
            <span class="mono" data-demo-slider-out>68%</span>
          </div>
          <input id="demo-slider-field" type="range" min="0" max="100" value="68" aria-valuetext="68%" ${disabledAttr} data-demo-slider />
          ${errHtml}
        </div>`;
    case "badge":
      return `
        <div data-component="badge" data-state="${state}" style="padding:1rem;display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;width:100%">
          <span class="nui-badge">Neutro</span>
          <span class="nui-badge" data-tone="accent">Acento reactivo</span>
          <span class="nui-badge" role="status" style="border-color:var(--nui-success);color:var(--nui-success)">✓ Verificado AA</span>
          <span class="nui-badge" style="border-color:var(--nui-error);color:var(--nui-error)">! Alerta</span>
        </div>`;
    case "list":
      return `
        <section data-component="list" data-state="${state}" aria-label="Lista interactiva" style="width:100%">
          <header style="padding:0.65rem 1rem;border-bottom:1px solid var(--nui-border)">
            <strong style="font-family:var(--nui-font-display);font-size:0.95rem">Capas activas (↑ / ↓)</strong>
          </header>
          ${
            state === "empty"
              ? `<p style="padding:1rem;text-align:center;font-size:0.84rem;color:var(--nui-fg-muted);margin:0">No hay elementos.</p>`
              : `<ul data-demo-list style="list-style:none;margin:0;padding:0">
                  <li><button type="button" aria-current="true" ${disabledAttr} style="width:100%;min-height:44px;display:flex;justify-content:space-between;align-items:center;padding:0.55rem 1rem;border:0;border-bottom:1px solid var(--nui-border);background:var(--nui-accent-container);color:var(--nui-on-accent-container);text-align:left;cursor:pointer"><span>Pigmento · Material You Expressive</span><span class="mono" style="font-size:0.74rem">OKLCH</span></button></li>
                  <li><button type="button" ${disabledAttr} style="width:100%;min-height:44px;display:flex;justify-content:space-between;align-items:center;padding:0.55rem 1rem;border:0;border-bottom:1px solid var(--nui-border);background:transparent;color:var(--nui-fg);text-align:left;cursor:pointer"><span>Liquid Glass · 24 acabados</span><span class="mono" style="font-size:0.74rem">Snell</span></button></li>
                  <li><button type="button" ${disabledAttr} style="width:100%;min-height:44px;display:flex;justify-content:space-between;align-items:center;padding:0.55rem 1rem;border:0;background:transparent;color:var(--nui-fg);text-align:left;cursor:pointer"><span>Bokeh · Óptica de lente</span><span class="mono" style="font-size:0.74rem">f/1.4</span></button></li>
                </ul>`
          }
        </section>`;
    default:
      return `<div style="padding:1rem">${escapeHtml(componentId)}</div>`;
  }
}

function openAccessibleOverlay(kind, triggerEl) {
  const host = document.createElement("div");
  host.className = "nui-overlay-root";
  const titleId = `overlay-title-${Date.now()}`;
  const isDrawer = kind === "drawer";
  host.innerHTML = `
    <div class="nui-overlay-backdrop" aria-hidden="true"></div>
    <div class="${isDrawer ? "nui-drawer-box" : "nui-dialog-box"}" role="dialog" aria-modal="true" aria-labelledby="${titleId}">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;border-bottom:1px solid var(--nui-border);padding-bottom:0.65rem">
        <h2 id="${titleId}" style="font-size:1.15rem">${isDrawer ? "Drawer de Nostalgia" : "Modal de Nostalgia"}</h2>
        <button type="button" class="btn btn-sm" data-close-overlay aria-label="Cerrar">Cerrar</button>
      </div>
      <p style="margin:0.75rem 0;font-size:0.9rem;color:var(--nui-fg-muted)">
        Este ${isDrawer ? "panel lateral" : "diálogo"} demuestra el contrato ARIA completo: foco atrapado dentro del diálogo con Tab / Shift+Tab, cierre con Escape y retorno automático del foco al botón original.
      </p>
      <div style="display:flex;justify-content:flex-end;gap:0.5rem;margin-top:auto;padding-top:0.75rem;border-top:1px solid var(--nui-border)">
        <button type="button" class="btn btn-sm" data-close-overlay>Cancelar</button>
        <button type="button" class="btn btn-sm btn-accent" data-close-overlay>Confirmar</button>
      </div>
    </div>
  `;

  document.body.appendChild(host);
  const dialog = host.querySelector('[role="dialog"]');
  const focusables = () =>
    Array.from(dialog.querySelectorAll('button:not([disabled]), a[href], input:not([disabled])'));
  focusables()[0]?.focus();

  const close = () => {
    window.removeEventListener("keydown", onKey);
    host.remove();
    triggerEl?.focus?.();
  };

  const onKey = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === "Tab") {
      const list = focusables();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  window.addEventListener("keydown", onKey);
  host.querySelector(".nui-overlay-backdrop")?.addEventListener("click", close);
  host.querySelectorAll("[data-close-overlay]").forEach((btn) => btn.addEventListener("click", close));
}

/**
 * Monta un componente compartido real dentro de `container` aplicando TODAS las capacidades
 * configuradas y devolviendo una función `destroy()` limpia.
 */
export function mountLiveComponent(container, componentId, config) {
  const lowPower = Boolean(config.lowPower);
  const state = config.state ?? "default";
  const lightRes = bakedLight(config.lightPreset ?? "studio", config.lightIntensity ?? 0.65, {
    ...(config.lightChannels ?? {}),
    lowPower,
  });
  const matRes = materialSurface(config.materialKind ?? "none", {
    grain: config.materialGrain ?? 0.4,
    roughness: config.materialRoughness ?? 0.65,
    moisture: config.materialMoisture ?? 0,
    lowPower,
  });
  const partRes = particleSheet(config.particleKind ?? "none", {
    density: config.particleDensity ?? 0.55,
    speed: config.particleSpeed ?? 1,
    paused: Boolean(config.particlesPaused),
    lowPower,
  });

  container.innerHTML = "";
  const surface = document.createElement("div");
  surface.className = "nui-adaptive-container nui-surface";
  surface.style.width = "100%";
  surface.style.overflow = "hidden";
  surface.style.position = "relative";

  if (matRes.active) {
    Object.assign(surface.style, matRes.style);
  }
  if (lightRes.active && lightRes.boxShadow !== "none") {
    surface.style.boxShadow = lightRes.boxShadow;
  }

  // Capas ópticas aria-hidden
  const bokehEl = document.createElement("span");
  bokehEl.className = "nui-bokeh-layer";
  bokehEl.setAttribute("aria-hidden", "true");
  surface.appendChild(bokehEl);

  if (lightRes.active) {
    const lightEl = document.createElement("span");
    lightEl.className = "nui-overlay-layer";
    lightEl.setAttribute("aria-hidden", "true");
    Object.assign(lightEl.style, lightRes.overlayStyle);
    surface.appendChild(lightEl);
  }

  if (partRes.active) {
    const partEl = document.createElement("span");
    partEl.className = "nui-overlay-layer";
    partEl.setAttribute("aria-hidden", "true");
    Object.assign(partEl.style, partRes.layerStyle);
    surface.appendChild(partEl);
  }

  const contentWrap = document.createElement("div");
  contentWrap.style.position = "relative";
  contentWrap.style.zIndex = "5";
  contentWrap.innerHTML = renderInnerMarkup(componentId, state);
  surface.appendChild(contentWrap);
  container.appendChild(surface);

  // Interacciones internas del componente
  const playBtn = contentWrap.querySelector("[data-demo-play]");
  playBtn?.addEventListener("click", () => {
    const playing = playBtn.getAttribute("aria-pressed") === "true";
    playBtn.setAttribute("aria-pressed", String(!playing));
    playBtn.setAttribute("aria-label", playing ? "Reproducir" : "Pausar");
    playBtn.textContent = playing ? "▶" : "❚❚";
  });

  const slider = contentWrap.querySelector("[data-demo-slider]");
  const sliderOut = contentWrap.querySelector("[data-demo-slider-out]");
  slider?.addEventListener("input", () => {
    const val = `${slider.value}%`;
    slider.setAttribute("aria-valuetext", val);
    if (sliderOut) sliderOut.textContent = val;
  });

  const listUl = contentWrap.querySelector("[data-demo-list]");
  listUl?.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const btns = Array.from(listUl.querySelectorAll("button:not([disabled])"));
    const idx = btns.indexOf(document.activeElement);
    if (idx < 0) return;
    e.preventDefault();
    const next = e.key === "ArrowDown" ? (idx + 1) % btns.length : (idx - 1 + btns.length) % btns.length;
    btns[next]?.focus();
  });

  contentWrap.querySelector("[data-open-demo-modal]")?.addEventListener("click", (e) => {
    openAccessibleOverlay("modal", e.currentTarget);
  });
  contentWrap.querySelector("[data-open-demo-drawer]")?.addEventListener("click", (e) => {
    openAccessibleOverlay("drawer", e.currentTarget);
  });

  // 1. Liquid Glass opt-in
  let glassHandle = null;
  if (config.glassEnabled) {
    glassHandle = createLiquidGlassSurface(surface, {
      enabled: true,
      preset: config.glassPreset ?? "extra-claro",
      ...(config.glassOverrides ?? {}),
      mode: "backdrop",
      lowPower,
    });
  }

  // 2. Bokeh opt-in
  let bokehCtrl = null;
  if (config.bokehEnabled) {
    bokehCtrl = createBokehController(surface, {
      enabled: true,
      mode: config.bokehMode ?? "fondo",
      aperture: config.bokehAperture ?? 1.8,
      focalPlane: config.bokehFocalPlane ?? 0.45,
      focalBand: config.bokehFocalBand ?? 0.38,
      falloff: config.bokehFalloff ?? 1.25,
      cursorFollow: config.bokehMode === "selectivo",
      lowPower,
    });
  }

  // 3. Velocity Motion Blur opt-in (motion)
  let lastPtr = null;
  const filterId = `site-mb-${componentId}`;
  const onPointerMove = (e) => {
    if (!config.motionBlurEnabled || lowPower) return;
    const now = performance.now();
    if (lastPtr) {
      const dt = Math.max(0.01, (now - lastPtr.t) / 1000);
      applyVelocityMotionBlur(
        contentWrap,
        filterId,
        (e.clientX - lastPtr.x) / dt,
        (e.clientY - lastPtr.y) / dt,
        { maxBlurPx: 9, lowPower },
      );
    }
    lastPtr = { x: e.clientX, y: e.clientY, t: now };
  };
  const onPointerLeave = () => {
    lastPtr = null;
    applyVelocityMotionBlur(contentWrap, filterId, 0, 0, { lowPower: true });
  };
  if (config.motionBlurEnabled) {
    surface.addEventListener("pointermove", onPointerMove, { passive: true });
    surface.addEventListener("pointerleave", onPointerLeave);
  }

  return () => {
    glassHandle?.destroy();
    bokehCtrl?.destroy();
    surface.removeEventListener("pointermove", onPointerMove);
    surface.removeEventListener("pointerleave", onPointerLeave);
  };
}
