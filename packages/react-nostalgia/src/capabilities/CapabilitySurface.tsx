"use client";

/**
 * CapabilitySurface — Resuelve y aplica todas las capacidades de Nostalgia v1
 * (Pigmento M3 Expressive, Serifa, motion + motion blur por velocidad, Liquid Glass 24 acabados,
 * Bokeh de lente, bakedLight, materialSurface, particleSheet y bajo consumo) sobre
 * cualquiera de los 13 componentes compartidos sin romper sus contratos ARIA.
 */
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  buildReactiveCssVariables,
  generateMaterialExpressiveTheme,
} from "../../../../engines/pigmento/index.ts";
import { resolveFontPreset, resolveSerifaFromSeed } from "../../../../selectors/serifa/index.ts";
import {
  createLiquidGlassSurface,
  type LiquidGlassConfig,
} from "../../../../src/glass/index.ts";
import { createBokehController, type BokehConfig } from "../../../../engines/bokeh/index.ts";
import {
  bakedLight,
  materialSurface,
  particleSheet,
  type BakedLightPreset,
  type MaterialSurfaceKind,
  type ParticleKind,
} from "../../../../src/helpers/index.ts";
import { applyVelocityMotionBlur, NOSTALGIA_SPRINGS } from "../../../../src/motion/index.ts";
import type { NostalgiaCapabilityProps } from "../types.ts";
import { useNostalgiaContext } from "./NostalgiaProvider.tsx";

export interface ResolvedCapabilities {
  effectiveLowPower: boolean;
  effectiveReducedMotion: boolean;
  spring: (typeof NOSTALGIA_SPRINGS)[keyof typeof NOSTALGIA_SPRINGS];
  wrapperStyle: CSSProperties;
  dataAttrs: Record<string, string | undefined>;
  lightOverlayStyle: CSSProperties | null;
  particleOverlayStyle: CSSProperties | null;
  hasBokeh: boolean;
  onPointerMoveVelocity?: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerLeaveVelocity?: () => void;
}

function normalizeGlass(glass: NostalgiaCapabilityProps["glass"]): Partial<LiquidGlassConfig> | null {
  if (!glass) return null;
  if (glass === true) return { enabled: true, preset: "extra-claro" };
  if (typeof glass === "string") return { enabled: true, preset: glass };
  return { enabled: glass.enabled ?? true, preset: glass.preset ?? "extra-claro", ...glass };
}

function normalizeBokeh(bokeh: NostalgiaCapabilityProps["bokeh"]): Partial<BokehConfig> | null {
  if (!bokeh) return null;
  if (bokeh === true) return { enabled: true, mode: "fondo" };
  return { enabled: bokeh.enabled ?? true, ...bokeh };
}

export function useResolvedCapabilities(
  caps: NostalgiaCapabilityProps,
  surfaceRef: React.RefObject<HTMLElement | null>,
): ResolvedCapabilities {
  const ctx = useNostalgiaContext();
  const filterId = `nui-mb-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const lastPointer = useRef<{ x: number; y: number; t: number } | null>(null);

  const effectiveLowPower = Boolean(caps.lowPower || ctx?.lowPower || ctx?.reducedTransparency || ctx?.highContrast);
  const effectiveReducedMotion = Boolean(caps.motionConfig?.disabled || ctx?.reducedMotion || effectiveLowPower);

  const glassCfg = useMemo(() => normalizeGlass(caps.glass), [caps.glass]);
  const bokehCfg = useMemo(() => normalizeBokeh(caps.bokeh), [caps.bokeh]);

  // 1. Pigmento reactivo local (si el componente recibe acentos/modo propios)
  const pigmentoVars = useMemo(() => {
    if (!caps.pigmento) return null;
    const mode = caps.pigmento.mode ?? ctx?.mode ?? "light";
    const theme = generateMaterialExpressiveTheme({
      accents: caps.pigmento.accents ?? ctx?.accents ?? ["#3b5bdb"],
      variant: caps.pigmento.variant ?? ctx?.variant ?? "expressive",
      contrast: ctx?.highContrast ? "high" : caps.pigmento.contrast ?? ctx?.contrast ?? "standard",
    });
    return buildReactiveCssVariables(theme, mode, { opacity: caps.pigmento.opacity }).vars;
  }, [caps.pigmento, ctx?.mode, ctx?.accents, ctx?.variant, ctx?.contrast, ctx?.highContrast]);

  // 2. Serifa local (semilla o data-font-preset)
  const serifaResolved = useMemo(() => {
    if (!caps.serifa) return null;
    if (caps.serifa.seedFont) {
      return resolveSerifaFromSeed(caps.serifa.seedFont, { mood: caps.serifa.mood });
    }
    if (caps.serifa.fontPreset) {
      return resolveFontPreset(caps.serifa.fontPreset, { mood: caps.serifa.mood });
    }
    return null;
  }, [caps.serifa]);

  // 3. bakedLight
  const lightRes = useMemo(() => {
    if (!caps.light) return null;
    if (typeof caps.light === "string") {
      return bakedLight(caps.light as BakedLightPreset, 0.72, { lowPower: effectiveLowPower });
    }
    return bakedLight(caps.light.preset ?? "studio", caps.light.intensity ?? 0.72, {
      ...caps.light,
      lowPower: effectiveLowPower || caps.light.lowPower,
    });
  }, [caps.light, effectiveLowPower]);

  // 4. materialSurface
  const materialRes = useMemo(() => {
    if (!caps.material) return null;
    if (typeof caps.material === "string") {
      return materialSurface(caps.material as MaterialSurfaceKind, { lowPower: effectiveLowPower });
    }
    return materialSurface(caps.material.kind ?? "papel", {
      ...caps.material,
      lowPower: effectiveLowPower || caps.material.lowPower,
    });
  }, [caps.material, effectiveLowPower]);

  // 5. particleSheet
  const particleRes = useMemo(() => {
    if (!caps.particles) return null;
    if (typeof caps.particles === "string") {
      return particleSheet(caps.particles as ParticleKind, {
        lowPower: effectiveLowPower,
        paused: effectiveReducedMotion,
      });
    }
    return particleSheet(caps.particles.kind ?? "polvo", {
      ...caps.particles,
      lowPower: effectiveLowPower || caps.particles.lowPower,
      paused: effectiveReducedMotion || caps.particles.paused,
    });
  }, [caps.particles, effectiveLowPower, effectiveReducedMotion]);

  // 6. Liquid Glass runtime (opt-in sobre liquid-glass.js)
  useEffect(() => {
    const el = surfaceRef.current;
    if (!el || !glassCfg?.enabled) return;
    const handle = createLiquidGlassSurface(el, {
      ...glassCfg,
      lowPower: effectiveLowPower || glassCfg.lowPower,
    });
    return () => handle.destroy();
  }, [surfaceRef, glassCfg, effectiveLowPower]);

  // 7. Bokeh óptico runtime
  useEffect(() => {
    const el = surfaceRef.current;
    if (!el || !bokehCfg?.enabled) return;
    const ctrl = createBokehController(el, {
      ...bokehCfg,
      lowPower: effectiveLowPower || bokehCfg.lowPower,
    });
    return () => ctrl.destroy();
  }, [surfaceRef, bokehCfg, effectiveLowPower]);

  const wrapperStyle = useMemo<CSSProperties>(() => {
    const style: Record<string, string | number | undefined> = {};
    if (pigmentoVars) Object.assign(style, pigmentoVars);
    if (serifaResolved) {
      style["--nui-font-display"] = serifaResolved.displayStack;
      style["--nui-font-sans"] = serifaResolved.sansStack;
      style["--nui-font-mono"] = serifaResolved.monoStack;
      style.fontFamily = serifaResolved.sansStack;
    }
    if (materialRes) {
      Object.assign(style, materialRes.cssVars, materialRes.style);
    }
    if (lightRes) {
      Object.assign(style, lightRes.cssVars);
      if (lightRes.active && lightRes.boxShadow !== "none") {
        style.boxShadow = lightRes.boxShadow;
      }
    }
    if (particleRes) {
      Object.assign(style, particleRes.cssVars);
    }
    return style as CSSProperties;
  }, [pigmentoVars, serifaResolved, materialRes, lightRes, particleRes]);

  const wantsMotionBlur = Boolean(caps.motionConfig?.motionBlur && !effectiveReducedMotion);

  const onPointerMoveVelocity = wantsMotionBlur
    ? (e: ReactPointerEvent<HTMLElement>) => {
        const el = surfaceRef.current;
        if (!el) return;
        const now = performance.now();
        const prev = lastPointer.current;
        lastPointer.current = { x: e.clientX, y: e.clientY, t: now };
        if (!prev) return;
        const dt = Math.max(0.008, (now - prev.t) / 1000);
        const vx = (e.clientX - prev.x) / dt;
        const vy = (e.clientY - prev.y) / dt;
        applyVelocityMotionBlur(el, filterId, vx, vy, {
          maxBlurPx: caps.motionConfig?.maxBlurPx ?? 8,
          lowPower: effectiveLowPower,
          reducedMotion: effectiveReducedMotion,
        });
      }
    : undefined;

  const onPointerLeaveVelocity = wantsMotionBlur
    ? () => {
        lastPointer.current = null;
        if (surfaceRef.current) {
          applyVelocityMotionBlur(surfaceRef.current, filterId, 0, 0, { lowPower: true });
        }
      }
    : undefined;

  const spring = NOSTALGIA_SPRINGS[caps.motionConfig?.spring ?? "tactile"];

  return {
    effectiveLowPower,
    effectiveReducedMotion,
    spring,
    wrapperStyle,
    dataAttrs: {
      "data-font-preset": serifaResolved?.presetId,
      "data-nui-material": materialRes?.active ? materialRes.kind : undefined,
      "data-nui-light": lightRes?.active ? lightRes.preset : undefined,
      "data-nui-particles": particleRes?.active ? particleRes.kind : undefined,
      "data-nostalgia-low-power": effectiveLowPower ? "true" : undefined,
    },
    lightOverlayStyle: lightRes?.active ? (lightRes.overlayStyle as CSSProperties) : null,
    particleOverlayStyle: particleRes?.active ? (particleRes.layerStyle as CSSProperties) : null,
    hasBokeh: Boolean(bokehCfg?.enabled && !effectiveLowPower),
    onPointerMoveVelocity,
    onPointerLeaveVelocity,
  };
}

export function CapabilityOverlays({ resolved }: { resolved: ResolvedCapabilities }) {
  if (resolved.effectiveLowPower) return null;
  return (
    <>
      {resolved.hasBokeh ? <span className="nui-bokeh-layer" aria-hidden="true" /> : null}
      {resolved.lightOverlayStyle ? (
        <span
          className="nui-overlay-layer"
          style={resolved.lightOverlayStyle}
          aria-hidden="true"
        />
      ) : null}
      {resolved.particleOverlayStyle ? (
        <span
          className="nui-overlay-layer"
          style={resolved.particleOverlayStyle}
          aria-hidden="true"
        />
      ) : null}
    </>
  );
}

export function splitCapabilityProps<T extends NostalgiaCapabilityProps>(
  props: T,
): { caps: NostalgiaCapabilityProps; rest: Omit<T, keyof NostalgiaCapabilityProps> } {
  const {
    pigmento,
    serifa,
    motionConfig,
    glass,
    bokeh,
    light,
    material,
    particles,
    lowPower,
    ...rest
  } = props;
  return {
    caps: { pigmento, serifa, motionConfig, glass, bokeh, light, material, particles, lowPower },
    rest,
  };
}

export function CapabilityBadgeStrip({
  caps,
  children,
}: {
  caps: NostalgiaCapabilityProps;
  children?: ReactNode;
}) {
  return <>{children}</>;
}
