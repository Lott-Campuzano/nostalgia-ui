"use client";

/**
 * useBokeh — Hook de React para enfoque y desenfoque óptico de lente (sin motion blur).
 */
import { useEffect, useMemo, useRef, type RefObject } from "react";
import {
  BOKEH_MODES,
  createBokehController,
  DEFAULT_BOKEH_CONFIG,
  getBokehModeSpec,
  type BokehConfig,
  type BokehController,
  type BokehModeId,
} from "../../../../engines/bokeh/index.ts";

export interface UseBokehOptions extends Partial<BokehConfig> {
  targetRef?: RefObject<HTMLElement | null>;
}

export function useBokeh(options: UseBokehOptions = {}) {
  const controllerRef = useRef<BokehController | null>(null);
  const {
    targetRef,
    enabled = DEFAULT_BOKEH_CONFIG.enabled,
    mode = DEFAULT_BOKEH_CONFIG.mode,
    lowPower = DEFAULT_BOKEH_CONFIG.lowPower,
    radiusPx = DEFAULT_BOKEH_CONFIG.radiusPx,
    aperture = DEFAULT_BOKEH_CONFIG.aperture,
    focalPlane = DEFAULT_BOKEH_CONFIG.focalPlane,
    focalX = DEFAULT_BOKEH_CONFIG.focalX,
    focalY = DEFAULT_BOKEH_CONFIG.focalY,
    focalBand = DEFAULT_BOKEH_CONFIG.focalBand,
    falloff = DEFAULT_BOKEH_CONFIG.falloff,
    bladeCount = DEFAULT_BOKEH_CONFIG.bladeCount,
    highlightGain = DEFAULT_BOKEH_CONFIG.highlightGain,
    cursorFollow = DEFAULT_BOKEH_CONFIG.cursorFollow,
  } = options;

  const modeSpec = useMemo(() => getBokehModeSpec(mode), [mode]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const node = targetRef?.current ?? document.documentElement;
    if (!node) return;
    const controller = createBokehController(node, {
      enabled,
      mode,
      lowPower,
      radiusPx,
      aperture,
      focalPlane,
      focalX,
      focalY,
      focalBand,
      falloff,
      bladeCount,
      highlightGain,
      cursorFollow,
    });
    controllerRef.current = controller;
    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, [targetRef]);

  useEffect(() => {
    controllerRef.current?.update({
      enabled,
      mode,
      lowPower,
      radiusPx,
      aperture,
      focalPlane,
      focalX,
      focalY,
      focalBand,
      falloff,
      bladeCount,
      highlightGain,
      cursorFollow,
    });
  }, [
    enabled,
    mode,
    lowPower,
    radiusPx,
    aperture,
    focalPlane,
    focalX,
    focalY,
    focalBand,
    falloff,
    bladeCount,
    highlightGain,
    cursorFollow,
  ]);

  return {
    modeSpec,
    modes: BOKEH_MODES,
    setMode: (next: BokehModeId) => controllerRef.current?.update({ mode: next }),
    setFocalPoint: (x: number, y: number) => controllerRef.current?.setFocalPoint(x, y),
    update: (patch: Partial<BokehConfig>) => controllerRef.current?.update(patch),
  };
}
