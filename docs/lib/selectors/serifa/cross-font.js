/**
 * Serifa — Controlador neutro de `data-font-preset` desacoplado de cualquier tema visual.
 * Resuelve presets neutros (`editorial`, `moderno`, `expresivo`, `humanista`, `tecnico`)
 * o cualquier fuente semilla personalizada y emite `--nui-font-*` + métricas de compensación.
 */

import {
  resolveSerifaFromSeed,
                
                            
} from "./graph.js";
import { NEUTRAL_FONT_PRESETS } from "./kits.js";

                                 
             
               
             
               
               
             
                  

export function loadGoogleFontStylesheet(id        , href               )       {
  if (!href || typeof document === "undefined") return;
  const linkId = `serifa-gfont-${id}`;
  if (document.getElementById(linkId)) return;
  const link = document.createElement("link");
  link.id = linkId;
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

export function injectSerifaMetricsStyle(id        , css        )       {
  if (!css || typeof document === "undefined") return;
  const styleId = `serifa-metrics-${id}`;
  let el = document.getElementById(styleId)                           ;
  if (!el) {
    el = document.createElement("style");
    el.id = styleId;
    document.head.appendChild(el);
  }
  el.textContent = css;
}

export function resolveFontPreset(
  presetOrSeed                     ,
  options                      = {},
)                       {
  const key = presetOrSeed === "default" ? "editorial" : presetOrSeed;
  const preset = NEUTRAL_FONT_PRESETS.find((p) => p.id === key);
  if (preset) {
    return resolveSerifaFromSeed(preset.seed, {
      mood: options.mood ?? preset.mood,
      presetId: preset.id,
    });
  }
  return resolveSerifaFromSeed(key, { mood: options.mood });
}

/**
 * Aplica `data-font-preset` y las variables `--nui-font-display`, `--nui-font-sans`,
 * `--nui-font-mono` (más tracking compensado) sin alterar el tema de color activo.
 */
export function applySerifaPreset(
  target             ,
  presetOrSeed                     ,
  options                                           = {},
)                       {
  const resolved = resolveFontPreset(presetOrSeed, options);
  target.dataset.fontPreset = resolved.presetId;
  target.style.setProperty("--nui-font-display", resolved.displayStack);
  target.style.setProperty("--nui-font-sans", resolved.sansStack);
  target.style.setProperty("--nui-font-mono", resolved.monoStack);
  target.style.setProperty("--nui-tracking-display", `${resolved.roles.display.metrics.trackingEm}em`);
  target.style.setProperty("--nui-tracking-sans", `${resolved.roles.sans.metrics.trackingEm}em`);

  if (options.loadFonts !== false) {
    loadGoogleFontStylesheet(resolved.presetId, resolved.googleFontsHref);
    injectSerifaMetricsStyle(resolved.presetId, resolved.metricCompensationCss);
  }

  return resolved;
}

export function resetSerifaPreset(target             )                       {
  return applySerifaPreset(target, "editorial");
}
