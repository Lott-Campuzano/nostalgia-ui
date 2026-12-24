"use client";

/**
 * useVelocityMotionBlur — Acopla el vector de velocidad `(vx, vy)` de `motion` (Framer Motion)
 * a un filtro SVG direccional anisotrópico sin re-renderizar React por cuadro.
 */
import { useCallback, useId, type RefObject } from "react";
import {
  applyVelocityMotionBlur,
  type VelocityMotionBlurOptions,
} from "../../../../src/motion/index.ts";

export function useVelocityMotionBlur(
  targetRef: RefObject<HTMLElement | null>,
  options: VelocityMotionBlurOptions = {},
) {
  const filterId = `nui-vel-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const updateVelocity = useCallback(
    (vx: number, vy: number) => {
      const node = targetRef.current;
      if (!node) return null;
      return applyVelocityMotionBlur(node, filterId, vx, vy, options);
    },
    [targetRef, filterId, options.lowPower, options.maxBlurPx, options.sensitivity, options.thresholdPxPerSec, options.reducedMotion],
  );

  const reset = useCallback(() => {
    const node = targetRef.current;
    if (!node) return;
    applyVelocityMotionBlur(node, filterId, 0, 0, { lowPower: true });
  }, [targetRef, filterId]);

  return { filterId, updateVelocity, reset };
}
