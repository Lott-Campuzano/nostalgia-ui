/**
 * Nostalgia v1 — Estado global persistido y shell de navegación compartido del sitio web.
 * Conecta directamente el motor real de Pigmento (Material You Expressive), Serifa y Bajo consumo.
 */

import {
  applyReactivePigmento,
  generateMaterialExpressiveTheme,
} from "../lib/engines/pigmento/index.js";
import { applySerifaPreset } from "../lib/selectors/serifa/index.js";

const STORAGE_KEY = "nostalgia_v1_state";

const DEFAULT_STATE = {
  mode: "light",
  accents: ["#3b5bdb", "#0b7285"],
  variant: "expressive",
  contrast: "standard",
  seedFont: "IBM Plex Sans",
  lowPower: false,
};

let state = loadState();
const listeners = new Set();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      accents:
        Array.isArray(parsed.accents) && parsed.accents.length > 0
          ? parsed.accents.slice(0, 5)
          : DEFAULT_STATE.accents,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Modo privado o almacenamiento bloqueado
  }
}

export function getSiteState() {
  return { ...state, accents: [...state.accents] };
}

export function subscribeSiteState(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function applyGlobalSystem() {
  const highContrast =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-contrast: more)").matches;
  const reducedTransparency =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-transparency: reduce)").matches;

  const theme = generateMaterialExpressiveTheme({
    accents: state.accents,
    variant: state.variant,
    contrast: highContrast ? "high" : state.contrast,
  });

  const root = document.documentElement;
  applyReactivePigmento(root, theme, state.mode, {
    opacity: state.lowPower || reducedTransparency ? 0.99 : 0.94,
  });
  applySerifaPreset(root, state.seedFont);
  root.style.setProperty("--nui-font-display", '"IBM Plex Sans", "Inter", system-ui, sans-serif');
  root.style.setProperty("--nui-font-sans", '"Inter", system-ui, -apple-system, sans-serif');
  root.dataset.nostalgiaLowPower = state.lowPower ? "true" : "false";
  return theme;
}

export function updateSiteState(patch) {
  state = { ...state, ...patch };
  saveState();
  const theme = applyGlobalSystem();
  for (const fn of listeners) fn(getSiteState(), theme);
  syncHeaderControls();
  return theme;
}

function syncHeaderControls() {
  const modeBtn = document.querySelector("[data-global-mode]");
  if (modeBtn) {
    modeBtn.textContent = state.mode === "light" ? "Claro → Oscuro" : "Oscuro → Claro";
    modeBtn.setAttribute("aria-pressed", String(state.mode === "dark"));
  }
  const lpBtn = document.querySelector("[data-global-low-power]");
  if (lpBtn) {
    lpBtn.textContent = state.lowPower ? "Bajo consumo: ON" : "Bajo consumo";
    lpBtn.setAttribute("aria-pressed", String(state.lowPower));
  }
  const accentInput = document.querySelector("[data-global-accent]");
  if (accentInput && accentInput.value.toLowerCase() !== state.accents[0].toLowerCase()) {
    accentInput.value = state.accents[0];
  }
}

export function mountGlobalShell(page, prefix) {
  applyGlobalSystem();
  if (typeof document !== "undefined" && !document.getElementById("nui-ambient-canvas")) {
    const bg = document.createElement("div");
    bg.id = "nui-ambient-canvas";
    bg.className = "nui-ambient-canvas";
    bg.setAttribute("aria-hidden", "true");
    bg.innerHTML = '<span class="nui-bokeh-orb nui-bokeh-a"></span><span class="nui-bokeh-orb nui-bokeh-b"></span><span class="nui-bokeh-orb nui-bokeh-c"></span><span class="nui-grain-veil"></span>';
    document.body.prepend(bg);
  }

  const headerHost = document.getElementById("app-header");
  const footerHost = document.getElementById("app-footer");

  const navItems = [
    { id: "home", href: `${prefix}`, label: "Inicio" },
    { id: "funciones", href: `${prefix}#funciones`, label: "Funciones" },
    { id: "playground", href: `${prefix}playground/`, label: "Playground" },
    { id: "componentes", href: `${prefix}componentes/`, label: "Componentes" },
    { id: "demos", href: `${prefix}demos/`, label: "Demos" },
    { id: "documentacion", href: `${prefix}documentacion/`, label: "Documentación" },
    { id: "atribuciones", href: `${prefix}atribuciones/`, label: "Atribuciones" },
    { id: "ayuda", href: `${prefix}ayuda/`, label: "Ayuda" },
  ];

  const activeKey = page.startsWith("demo-") ? "demos" : page;

  if (headerHost) {
    headerHost.innerHTML = `
      <header class="site-header nui-glass-shell">
        <div class="site-nav-inner">
          <a class="site-wordmark" href="${prefix}"><img src="${prefix}assets/icon.svg" alt="" width="28" height="28" class="site-wordmark-icon" /><span>Nostalgia</span></a>
          <nav class="site-nav-links" aria-label="Navegación principal">
            ${navItems
              .map(
                (item) => `
              <a class="site-nav-link" href="${item.href}" ${
                activeKey === item.id ? 'aria-current="page"' : ""
              }>${item.label}</a>`,
              )
              .join("")}
          </nav>
          <div class="site-nav-controls">
            <select class="variant-select" data-global-variant aria-label="Variante cromática de Pigmento" title="Variante de Pigmento">
              <option value="expressive" ${state.variant === "expressive" ? "selected" : ""}>Expressive</option>
              <option value="tonal_spot" ${state.variant === "tonal_spot" ? "selected" : ""}>Tonal</option>
              <option value="vibrant" ${state.variant === "vibrant" ? "selected" : ""}>Vibrant</option>
              <option value="monochrome" ${state.variant === "monochrome" ? "selected" : ""}>Mono</option>
            </select>
            <label class="accent-dot-picker" title="Color acento reactivo de Pigmento">
              <span>Acento</span>
              <input type="color" data-global-accent value="${state.accents[0]}" aria-label="Color acento de Pigmento" />
            </label>
            <button type="button" class="btn btn-sm" data-global-mode aria-pressed="${state.mode === "dark"}">
              ${state.mode === "light" ? "Claro → Oscuro" : "Oscuro → Claro"}
            </button>
            <button type="button" class="btn btn-sm" data-global-low-power aria-pressed="${state.lowPower}">
              ${state.lowPower ? "Bajo consumo: ON" : "Bajo consumo"}
            </button>
          </div>
        </div>
      </header>
    `;

    headerHost.querySelector("[data-global-mode]")?.addEventListener("click", () => {
      updateSiteState({ mode: state.mode === "light" ? "dark" : "light" });
    });
    headerHost.querySelector("[data-global-low-power]")?.addEventListener("click", () => {
      updateSiteState({ lowPower: !state.lowPower });
    });
    headerHost.querySelector("[data-global-variant]")?.addEventListener("change", (e) => {
      updateSiteState({ variant: e.target.value });
    });
    headerHost.querySelector("[data-global-accent]")?.addEventListener("input", (e) => {
      const next = [...state.accents];
      next[0] = e.target.value;
      updateSiteState({ accents: next });
    });
  }

  if (footerHost) {
    footerHost.innerHTML = `
      <footer class="site-footer nui-glass-shell">
        <div class="site-footer-inner">
          <span>© 2026 Lott Campuzano — Nostalgia · Licencia MIT.</span>
          <div style="display:flex;flex-wrap:wrap;gap:1rem">
            <a href="${prefix}playground/">Playground</a>
            <a href="${prefix}componentes/">13 Componentes</a>
            <a href="${prefix}demos/">Demos</a>
            <a href="${prefix}documentacion/">Documentación</a>
            <a href="${prefix}atribuciones/">Atribuciones</a>
            <a href="${prefix}ayuda/">Ayuda</a>
            <a href="https://github.com/Lott-Campuzano/nostalgia-ui/issues/new" target="_blank" rel="noreferrer noopener">Abrir Issue</a>
            <a href="mailto:lott-campuzano@proton.me">lott-campuzano@proton.me</a>
            <a href="https://github.com/Lott-Campuzano/nostalgia-ui" target="_blank" rel="noreferrer noopener">GitHub</a>
          </div>
        </div>
        <p class="site-footer-signature">
          Hecho con &lt;3 por <a href="https://lott-campuzano.vercel.app/" target="_blank" rel="noreferrer noopener">Lott Campuzano</a>
        </p>
      </footer>
    `;
  }
}

export function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
