/**
 * Bokeh — Controlador runtime de enfoque/desenfoque óptico (Nostalgia v1).
 * Calcula radio efectivo desde apertura f-stop y plano focal, soporta seguimiento
 * por cursor opcional y degrada con seguridad en bajo consumo, transparencia reducida
 * y prefers-reduced-motion.
 */

import { getBokehModeSpec } from "./modes.js";
                                                               

export const DEFAULT_BOKEH_CONFIG              = {
  enabled: false,
  mode: "fondo",
  lowPower: false,
  ...getBokehModeSpec("fondo").defaults,
};

function clamp(v        , min        , max        )         {
  return Math.max(min, Math.min(max, v));
}

export function computeEffectiveBokehRadius(
  config             ,
  preferences                                                             = {},
)         {
  if (!config.enabled || config.lowPower || preferences.reducedTransparency) return 0;
  const spec = getBokehModeSpec(config.mode);
  // f/1.2 produce máximo círculo de confusión; f/16 produce máxima nitidez
  const apertureFactor = clamp(2.8 / clamp(config.aperture, 1.2, 16), 0.12, 1.9);
  const falloffFactor = clamp(config.falloff, 0.4, 2.5);
  let radius = clamp(config.radiusPx * apertureFactor * (0.7 + falloffFactor * 0.25), 0, 42);
  if (preferences.reducedMotion) {
    radius = Math.min(radius, spec.lowPowerRadiusCap);
  }
  return Number(radius.toFixed(1));
}

export function applyBokehToRoot(root             , config             )   
                         
                               
                            
  {
  const reducedMotion =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const reducedTransparency =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-transparency: reduce)").matches);
  const effectiveRadiusPx = computeEffectiveBokehRadius(config, {
    reducedMotion,
    reducedTransparency,
  });

  const active = config.enabled && !config.lowPower && !reducedTransparency;
  root.dataset.bokeh = active ? "on" : "off";
  root.dataset.bokehMode = config.mode;
  root.dataset.bokehLowPower = config.lowPower || reducedTransparency ? "true" : "false";

  root.style.setProperty("--bokeh-radius", `${effectiveRadiusPx}px`);
  root.style.setProperty("--bokeh-aperture", clamp(config.aperture, 1.2, 16).toFixed(1));
  root.style.setProperty("--bokeh-focal-plane", clamp(config.focalPlane, 0, 1).toFixed(2));
  root.style.setProperty("--bokeh-focal-x", `${Math.round(clamp(config.focalX, 0, 1) * 100)}%`);
  root.style.setProperty("--bokeh-focal-y", `${Math.round(clamp(config.focalY, 0, 1) * 100)}%`);
  root.style.setProperty("--bokeh-focal-band", `${Math.round(clamp(config.focalBand, 0.1, 0.9) * 100)}%`);
  root.style.setProperty("--bokeh-falloff", clamp(config.falloff, 0.4, 2.5).toFixed(2));
  root.style.setProperty("--bokeh-blades", String(Math.round(clamp(config.bladeCount, 5, 9))));
  root.style.setProperty("--bokeh-highlight", clamp(config.highlightGain, 0, 1).toFixed(2));

  return { reducedMotion, reducedTransparency, effectiveRadiusPx };
}

export function createBokehController(
  target             ,
  initial                       = {},
)                  {
  const initialMode = getBokehModeSpec(initial.mode ?? DEFAULT_BOKEH_CONFIG.mode);
  let state              = {
    ...DEFAULT_BOKEH_CONFIG,
    ...initialMode.defaults,
    ...initial,
  };
  let lastMeta = applyBokehToRoot(target, state);
  let rafId = 0;

  const onPointerMove = (e              ) => {
    if (!state.enabled || !state.cursorFollow || state.lowPower || lastMeta.reducedMotion) return;
    const rect = target.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const ny = clamp((e.clientY - rect.top) / rect.height, 0, 1);
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      state = { ...state, focalX: nx, focalY: ny };
      target.style.setProperty("--bokeh-focal-x", `${Math.round(nx * 100)}%`);
      target.style.setProperty("--bokeh-focal-y", `${Math.round(ny * 100)}%`);
    });
  };

  if (typeof window !== "undefined") {
    target.addEventListener("pointermove", onPointerMove, { passive: true });
  }

  return {
    update(patch) {
      if (patch.mode && patch.mode !== state.mode) {
        const nextSpec = getBokehModeSpec(patch.mode);
        state = {
          ...state,
          ...nextSpec.defaults,
          ...patch,
          mode: nextSpec.id,
        };
      } else {
        state = { ...state, ...patch };
      }
      lastMeta = applyBokehToRoot(target, state);
    },
    setFocalPoint(x, y) {
      state = { ...state, focalX: clamp(x, 0, 1), focalY: clamp(y, 0, 1) };
      target.style.setProperty("--bokeh-focal-x", `${Math.round(state.focalX * 100)}%`);
      target.style.setProperty("--bokeh-focal-y", `${Math.round(state.focalY * 100)}%`);
    },
    getState() {
      return { ...state, ...lastMeta };
    },
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      if (typeof window !== "undefined") {
        target.removeEventListener("pointermove", onPointerMove);
      }
      delete target.dataset.bokeh;
      delete target.dataset.bokehMode;
      delete target.dataset.bokehLowPower;
      target.style.removeProperty("--bokeh-radius");
    },
  };
}
