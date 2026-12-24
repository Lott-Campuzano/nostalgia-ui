/**
 * Liquid Glass — Controlador opt-in sobre `liquid-glass.js` (liquidglass.dev)
 * con soporte para los 24 acabados editables y fallback CSS automático.
 */

import {
  createGlass,
  createSpring,
  DEFAULTS as LIQUID_GLASS_DEFAULTS,
  engine as LIQUID_GLASS_ENGINE,
  reducedMotion as liquidGlassReducedMotion,
  renderLensMap,
} from "../liquid-glass.js";
import {
  getGlassFinishSpec,
  LIQUID_GLASS_MAP,
  LIQUID_GLASS_PRESETS,
  type EditableGlassOverrides,
  type GlassFinishSpec,
  type GlassPresetId,
} from "./presets.ts";

export * from "./presets.ts";
export {
  createGlass,
  createSpring,
  renderLensMap,
  LIQUID_GLASS_DEFAULTS,
  LIQUID_GLASS_ENGINE,
  liquidGlassReducedMotion,
};

export type GlassRenderBackend = "svg-refraction" | "css-fallback" | "off";

export interface LiquidGlassConfig extends EditableGlassOverrides {
  enabled: boolean;
  preset: GlassPresetId;
  /** Usa `mode: "backdrop"` (refracción real en Chromium, blur esmerilado en WebKit/Gecko) o `"wrap"`. */
  mode?: "wrap" | "backdrop";
  lowPower?: boolean;
}

export interface LiquidGlassSurfaceHandle {
  update: (patch: Partial<LiquidGlassConfig>) => void;
  getState: () => { config: LiquidGlassConfig; spec: GlassFinishSpec; backend: GlassRenderBackend };
  destroy: () => void;
}

export function shouldUseCssGlassFallback(lowPower = false): boolean {
  if (lowPower || typeof window === "undefined") return true;
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const reducedTransparency = window.matchMedia?.("(prefers-reduced-transparency: reduce)").matches ?? false;
  const highContrast = window.matchMedia?.("(prefers-contrast: more)").matches ?? false;
  return reducedMotion || reducedTransparency || highContrast;
}

export function applyGlassCssVariables(target: HTMLElement, spec: GlassFinishSpec, enabled: boolean): void {
  target.dataset.nuiGlass = enabled ? "on" : "off";
  target.dataset.nuiGlassPreset = spec.id;
  target.style.setProperty("--nui-glass-ior", spec.ior.toFixed(2));
  target.style.setProperty("--nui-glass-blur", `${Math.max(0, Math.min(40, spec.blurPx))}px`);
  target.style.setProperty("--nui-glass-tint-alpha", spec.tintAlpha.toFixed(2));
  target.style.setProperty("--nui-glass-border-alpha", spec.borderAlpha.toFixed(2));
  target.style.setProperty("--nui-glass-radius", `${Math.max(0, Math.min(64, spec.radiusPx))}px`);
  target.style.setProperty("--nui-glass-chroma", spec.chroma.toFixed(2));
  target.style.setProperty("--nui-glass-specular", spec.specular.toFixed(2));
  if (spec.tintHex) {
    target.style.setProperty("--nui-glass-tint", spec.tintHex);
  } else {
    target.style.removeProperty("--nui-glass-tint");
  }
}

/**
 * Conecta el motor `liquid-glass.js` (opt-in) a un elemento HTML aplicando
 * cualquiera de los 24 acabados editables con fallback CSS automático y limpieza segura.
 */
export function createLiquidGlassSurface(
  target: HTMLElement,
  initial: Partial<LiquidGlassConfig> = {},
): LiquidGlassSurfaceHandle {
  let config: LiquidGlassConfig = {
    enabled: false,
    preset: "extra-claro",
    mode: "wrap",
    lowPower: false,
    ...initial,
  };
  let spec = getGlassFinishSpec(config.preset, config);
  let backend: GlassRenderBackend = "off";
  let glassInstance: ReturnType<typeof createGlass> | null = null;

  const teardownSvg = () => {
    if (glassInstance) {
      try {
        glassInstance.destroy();
      } catch {
        // Ignora errores de nodos ya desconectados
      }
      glassInstance = null;
    }
  };

  const sync = () => {
    spec = getGlassFinishSpec(config.preset, config);
    applyGlassCssVariables(target, spec, config.enabled);

    if (!config.enabled) {
      teardownSvg();
      backend = "off";
      target.dataset.nuiGlassBackend = backend;
      return;
    }

    if (shouldUseCssGlassFallback(config.lowPower)) {
      teardownSvg();
      backend = "css-fallback";
      target.dataset.nuiGlassBackend = backend;
      return;
    }

    const glassOptions = {
      fit: true,
      radius: spec.radiusPx,
      refraction: spec.refractionPx,
      bezel: spec.bezel,
      curvature: spec.curvature,
      ior: spec.ior,
      chroma: spec.chroma,
      blur: Math.min(spec.blurPx * 0.22, 6),
      specular: spec.specular,
      specularWidth: Math.max(1.5, spec.borderAlpha * 3),
      ...(config.mode === "backdrop" ? { mode: "backdrop" as const, fallback: `blur(${spec.blurPx}px) saturate(1.35)` } : {}),
    };

    try {
      if (!glassInstance) {
        glassInstance = createGlass(target, glassOptions);
      } else {
        glassInstance.update(glassOptions);
      }
      backend = "svg-refraction";
    } catch {
      teardownSvg();
      backend = "css-fallback";
    }
    target.dataset.nuiGlassBackend = backend;
  };

  sync();

  return {
    update(patch) {
      config = { ...config, ...patch };
      sync();
    },
    getState() {
      return { config: { ...config }, spec, backend };
    },
    destroy() {
      teardownSvg();
      delete target.dataset.nuiGlass;
      delete target.dataset.nuiGlassPreset;
      delete target.dataset.nuiGlassBackend;
    },
  };
}

export { LIQUID_GLASS_MAP, LIQUID_GLASS_PRESETS };
