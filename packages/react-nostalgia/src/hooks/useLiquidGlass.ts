"use client";

/**
 * useLiquidGlass — Hook opt-in de React sobre `liquid-glass.js` y el catálogo editable
 * de 24 acabados (reemplaza a `useFractal`).
 */
import { useEffect, useMemo, useRef, type RefObject } from "react";
import {
  createLiquidGlassSurface,
  getGlassFinishSpec,
  LIQUID_GLASS_PRESETS,
  type GlassPresetId,
  type LiquidGlassConfig,
  type LiquidGlassSurfaceHandle,
} from "../../../../src/glass/index.ts";

export interface UseLiquidGlassOptions extends Partial<LiquidGlassConfig> {
  targetRef: RefObject<HTMLElement | null>;
}

export function useLiquidGlass(options: UseLiquidGlassOptions) {
  const handleRef = useRef<LiquidGlassSurfaceHandle | null>(null);
  const { targetRef, enabled = false, preset = "extra-claro", lowPower = false, ...overrides } = options;

  const spec = useMemo(
    () => getGlassFinishSpec(preset, overrides),
    [
      preset,
      overrides.ior,
      overrides.blurPx,
      overrides.tintHex,
      overrides.tintAlpha,
      overrides.borderAlpha,
      overrides.radiusPx,
      overrides.refractionPx,
      overrides.bezel,
      overrides.curvature,
      overrides.chroma,
      overrides.specular,
    ],
  );

  useEffect(() => {
    const node = targetRef.current;
    if (!node) return;
    const handle = createLiquidGlassSurface(node, { enabled, preset, lowPower, ...overrides });
    handleRef.current = handle;
    return () => {
      handle.destroy();
      handleRef.current = null;
    };
  }, [targetRef]);

  useEffect(() => {
    handleRef.current?.update({ enabled, preset, lowPower, ...overrides });
  }, [enabled, preset, lowPower, spec, overrides.mode]);

  return {
    spec,
    presets: LIQUID_GLASS_PRESETS,
    setPreset: (next: GlassPresetId) => handleRef.current?.update({ preset: next }),
    update: (patch: Partial<LiquidGlassConfig>) => handleRef.current?.update(patch),
  };
}
