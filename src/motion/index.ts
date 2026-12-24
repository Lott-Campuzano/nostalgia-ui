/**
 * Nostalgia Motion — Wrapper delgado sobre `motion` (Framer Motion, https://motion.dev/).
 *
 * - Define resortes y transiciones calibradas compatibles con `motion/react` (sin clonar el motor).
 * - Calcula **motion blur direccional acoplado al vector de velocidad** `(vx, vy)`,
 *   desacoplado de Bokeh (que solo maneja enfoque/desenfoque óptico de lente).
 * - Respeta estrictamente `prefers-reduced-motion` y el modo `lowPower`.
 */

export interface NostalgiaSpringSpec {
  type: "spring";
  stiffness: number;
  damping: number;
  mass: number;
}

export const NOSTALGIA_SPRINGS = {
  tactile: { type: "spring", stiffness: 420, damping: 28, mass: 0.8 },
  gentle: { type: "spring", stiffness: 220, damping: 26, mass: 0.95 },
  snappy: { type: "spring", stiffness: 520, damping: 32, mass: 0.7 },
  expressive: { type: "spring", stiffness: 300, damping: 20, mass: 0.85 },
  camera: { type: "spring", stiffness: 260, damping: 30, mass: 1.0 },
} as const satisfies Record<string, NostalgiaSpringSpec>;

export type NostalgiaSpringName = keyof typeof NOSTALGIA_SPRINGS;

export interface VelocityMotionBlurOptions {
  /** Escala de desenfoque por px/s (por defecto 0.012) */
  sensitivity?: number;
  /** Límite superior en px para evitar halos exagerados (por defecto 14) */
  maxBlurPx?: number;
  /** Velocidad mínima (px/s) para activar estela (por defecto 40) */
  thresholdPxPerSec?: number;
  /** Desactiva el efecto inmediatamente en modo bajo consumo */
  lowPower?: boolean;
  /** Fuerza degradación si prefers-reduced-motion está activo */
  reducedMotion?: boolean;
}

export interface VelocityMotionBlurResult {
  active: boolean;
  speedPxPerSec: number;
  angleDeg: number;
  blurX: number;
  blurY: number;
  magnitudePx: number;
  /** Atributo `stdDeviation` listo para SVG `<feGaussianBlur>` */
  svgStdDeviation: string;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

/**
 * Convierte un vector de velocidad 2D `(vx, vy)` en px/s (proveniente de `useVelocity`
 * de `motion/react` o eventos Pointer/rAF) en un blur direccional anisotrópico `(blurX, blurY)`.
 */
export function computeVelocityMotionBlur(
  vx: number,
  vy: number,
  options: VelocityMotionBlurOptions = {},
): VelocityMotionBlurResult {
  const reduced = options.reducedMotion ?? prefersReducedMotion();
  if (options.lowPower || reduced) {
    return {
      active: false,
      speedPxPerSec: 0,
      angleDeg: 0,
      blurX: 0,
      blurY: 0,
      magnitudePx: 0,
      svgStdDeviation: "0 0",
    };
  }

  const sensitivity = options.sensitivity ?? 0.012;
  const maxBlurPx = clamp(options.maxBlurPx ?? 14, 0, 28);
  const threshold = options.thresholdPxPerSec ?? 40;

  const speed = Math.hypot(vx, vy);
  if (speed < threshold) {
    return {
      active: false,
      speedPxPerSec: Number(speed.toFixed(1)),
      angleDeg: 0,
      blurX: 0,
      blurY: 0,
      magnitudePx: 0,
      svgStdDeviation: "0 0",
    };
  }

  const excess = speed - threshold;
  const magnitude = clamp(excess * sensitivity, 0, maxBlurPx);
  const ux = Math.abs(vx) / speed;
  const uy = Math.abs(vy) / speed;
  const blurX = Number((magnitude * ux).toFixed(2));
  const blurY = Number((magnitude * uy).toFixed(2));
  const angleDeg = Number(((Math.atan2(vy, vx) * 180) / Math.PI).toFixed(1));

  return {
    active: magnitude > 0.15,
    speedPxPerSec: Number(speed.toFixed(1)),
    angleDeg,
    blurX,
    blurY,
    magnitudePx: Number(magnitude.toFixed(2)),
    svgStdDeviation: `${blurX} ${blurY}`,
  };
}

/**
 * Monta o actualiza un filtro SVG `<feGaussianBlur>` anisotrópico por ID para acoplar
 * el motion blur de `motion` al elemento objetivo sin recrear el árbol DOM por cuadro.
 */
export function ensureVelocityBlurSvgFilter(filterId: string): SVGFEGaussianBlurElement | null {
  if (typeof document === "undefined") return null;
  let host = document.getElementById("nostalgia-motion-blur-defs") as SVGSVGElement | null;
  if (!host) {
    host = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    host.id = "nostalgia-motion-blur-defs";
    host.setAttribute("aria-hidden", "true");
    host.style.cssText = "position:fixed;width:0;height:0;overflow:hidden;pointer-events:none;";
    document.body.appendChild(host);
  }
  let filter = document.getElementById(filterId) as SVGFilterElement | null;
  if (!filter) {
    filter = document.createElementNS("http://www.w3.org/2000/svg", "filter");
    filter.id = filterId;
    filter.setAttribute("color-interpolation-filters", "sRGB");
    const blur = document.createElementNS("http://www.w3.org/2000/svg", "feGaussianBlur");
    blur.setAttribute("in", "SourceGraphic");
    blur.setAttribute("stdDeviation", "0 0");
    filter.appendChild(blur);
    host.appendChild(filter);
  }
  return filter.querySelector("feGaussianBlur");
}

export function applyVelocityMotionBlur(
  target: HTMLElement,
  filterId: string,
  vx: number,
  vy: number,
  options: VelocityMotionBlurOptions = {},
): VelocityMotionBlurResult {
  const result = computeVelocityMotionBlur(vx, vy, options);
  const blurNode = ensureVelocityBlurSvgFilter(filterId);
  if (!result.active || !blurNode) {
    target.style.removeProperty("filter");
    target.dataset.nuiMotionBlur = "off";
    return result;
  }
  blurNode.setAttribute("stdDeviation", result.svgStdDeviation);
  target.style.filter = `url(#${filterId})`;
  target.dataset.nuiMotionBlur = "on";
  return result;
}
