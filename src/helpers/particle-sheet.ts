/**
 * Nostalgia Helpers — `particleSheet(kind, { density, speed, paused, interactive, lowPower })`
 *
 * Capas de partículas pausables (polvo, burbujas, nieve, polen):
 * - Modo por defecto: flipbook / parallax CSS ligero sin loop JS cuando no hay interacción.
 * - Modo interactivo / con inercia: Canvas 2D ligero que respeta `paused`, `lowPower`,
 *   `prefers-reduced-motion` y se pausa automáticamente cuando la pestaña está oculta.
 */

export type ParticleKind = "none" | "polvo" | "burbujas" | "nieve" | "polen";

export interface ParticleSheetOptions {
  /** Densidad normalizada [0.1..1] */
  density?: number;
  /** Multiplicador de velocidad [0.1..2.5] */
  speed?: number;
  /** Pausa explícita de la simulación/animación */
  paused?: boolean;
  /** Habilita Canvas 2D ligero cuando haya inercia o interacción del puntero */
  interactive?: boolean;
  /** Apaga toda capa de partículas en modo bajo consumo */
  lowPower?: boolean;
  /** Color base opcional */
  tintHex?: string;
}

export interface ParticleSpec {
  kind: Exclude<ParticleKind, "none">;
  label: string;
  defaultColor: string;
  baseCount: number;
  driftX: number;
  driftY: number;
  sizeRangePx: readonly [number, number];
  alphaRange: readonly [number, number];
}

export interface ParticleSheetDescriptor {
  kind: ParticleKind;
  active: boolean;
  paused: boolean;
  count: number;
  speed: number;
  durationSec: number;
  cssVars: Record<string, string>;
  layerStyle: Record<string, string>;
}

export const PARTICLE_SPECS: Record<Exclude<ParticleKind, "none">, ParticleSpec> = {
  polvo: {
    kind: "polvo",
    label: "Polvo en suspensión",
    defaultColor: "255 244 214",
    baseCount: 42,
    driftX: 8,
    driftY: 5,
    sizeRangePx: [1.2, 3.2],
    alphaRange: [0.18, 0.65],
  },
  burbujas: {
    kind: "burbujas",
    label: "Burbujas ascendentes",
    defaultColor: "215 242 255",
    baseCount: 34,
    driftX: 6,
    driftY: -32,
    sizeRangePx: [2.2, 7.5],
    alphaRange: [0.22, 0.72],
  },
  nieve: {
    kind: "nieve",
    label: "Nieve suave",
    defaultColor: "242 248 255",
    baseCount: 46,
    driftX: 12,
    driftY: 28,
    sizeRangePx: [1.8, 4.6],
    alphaRange: [0.28, 0.8],
  },
  polen: {
    kind: "polen",
    label: "Polen dorado",
    defaultColor: "250 226 140",
    baseCount: 30,
    driftX: 15,
    driftY: -6,
    sizeRangePx: [1.6, 3.8],
    alphaRange: [0.2, 0.68],
  },
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function isReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

/**
 * Calcula los parámetros y estilos CSS de un flipbook/parallax de partículas pausable.
 */
export function particleSheet(
  kind: ParticleKind = "polvo",
  options: ParticleSheetOptions = {},
): ParticleSheetDescriptor {
  const density = clamp(options.density ?? 0.5, 0.1, 1);
  const speed = clamp(options.speed ?? 1, 0.1, 2.5);
  const paused = Boolean(options.paused || isReducedMotion());
  const active = kind !== "none" && !options.lowPower;

  if (!active) {
    return {
      kind,
      active: false,
      paused: true,
      count: 0,
      speed: 0,
      durationSec: 0,
      cssVars: { "--nui-particles-state": "paused", "--nui-particles-opacity": "0" },
      layerStyle: { opacity: "0", animationPlayState: "paused" },
    };
  }

  const spec = PARTICLE_SPECS[kind];
  const count = Math.max(6, Math.round(spec.baseCount * density));
  const durationSec = Number((18 / speed).toFixed(2));
  const rgb = spec.defaultColor;

  const pattern =
    kind === "burbujas"
      ? `radial-gradient(circle at 18% 72%, rgb(${rgb} / 0.55) 0 2px, rgb(${rgb} / 0.12) 4px, transparent 5px), radial-gradient(circle at 68% 36%, rgb(${rgb} / 0.45) 0 3px, rgb(${rgb} / 0.1) 6px, transparent 7px), radial-gradient(circle at 44% 18%, rgb(${rgb} / 0.4) 0 1.5px, transparent 3.5px)`
      : `radial-gradient(circle at 16% 28%, rgb(${rgb} / 0.55) 0 1.6px, transparent 3px), radial-gradient(circle at 64% 62%, rgb(${rgb} / 0.45) 0 2.1px, transparent 3.8px), radial-gradient(circle at 82% 20%, rgb(${rgb} / 0.35) 0 1.4px, transparent 2.8px), radial-gradient(circle at 36% 84%, rgb(${rgb} / 0.42) 0 1.8px, transparent 3.2px)`;

  const tilePx = Math.round(140 - density * 56);

  return {
    kind,
    active: true,
    paused,
    count,
    speed,
    durationSec,
    cssVars: {
      "--nui-particles-state": paused ? "paused" : "running",
      "--nui-particles-duration": `${durationSec}s`,
      "--nui-particles-opacity": (0.35 + density * 0.55).toFixed(2),
    },
    layerStyle: {
      opacity: (0.35 + density * 0.55).toFixed(2),
      backgroundImage: pattern,
      backgroundSize: `${tilePx}px ${tilePx}px`,
      animationName: kind === "burbujas" ? "nui-particles-rise" : kind === "nieve" ? "nui-particles-fall" : "nui-particles-drift",
      animationDuration: `${durationSec}s`,
      animationTimingFunction: "linear",
      animationIterationCount: "infinite",
      animationPlayState: paused ? "paused" : "running",
    },
  };
}

export interface ParticleCanvasHandle {
  update: (patch: Partial<ParticleSheetOptions> & { kind?: ParticleKind }) => void;
  injectImpulse: (x: number, y: number, vx: number, vy: number, burstCount?: number) => void;
  destroy: () => void;
}

interface SimParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

/**
 * Monta un Canvas 2D ligero para escenas donde las partículas necesitan inercia
 * o respuesta a un puntero/objeto móvil (con pausa automática fuera de visibilidad).
 */
export function mountParticleCanvas(
  canvas: HTMLCanvasElement,
  kind: Exclude<ParticleKind, "none">,
  options: ParticleSheetOptions = {},
): ParticleCanvasHandle {
  let activeKind: ParticleKind = kind;
  let opts: ParticleSheetOptions = { density: 0.5, speed: 1, paused: false, lowPower: false, ...options };
  let particles: SimParticle[] = [];
  let rafId = 0;
  let lastTs = 0;

  const ctx = canvas.getContext("2d");

  const seedParticles = () => {
    if (activeKind === "none" || opts.lowPower) {
      particles = [];
      return;
    }
    const spec = PARTICLE_SPECS[activeKind];
    const targetCount = Math.max(8, Math.round(spec.baseCount * clamp(opts.density ?? 0.5, 0.1, 1)));
    const w = Math.max(1, canvas.width);
    const h = Math.max(1, canvas.height);
    particles = Array.from({ length: targetCount }, (_, i) => {
      const t = (i * 0.6180339887) % 1;
      const [minR, maxR] = spec.sizeRangePx;
      const [minA, maxA] = spec.alphaRange;
      return {
        x: ((i * 73.13) % w),
        y: ((i * 41.77) % h),
        vx: (t - 0.5) * spec.driftX,
        vy: spec.driftY * (0.55 + t * 0.7),
        r: minR + t * (maxR - minR),
        alpha: minA + ((i * 0.37) % 1) * (maxA - minA),
        phase: i * 1.13,
      };
    });
  };

  const renderFrame = (ts: number) => {
    rafId = 0;
    if (!ctx || opts.lowPower || opts.paused || activeKind === "none" || isReducedMotion() || document.hidden) {
      return;
    }
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    const w = canvas.width;
    const h = canvas.height;
    const speed = clamp(opts.speed ?? 1, 0.1, 2.5);
    const spec = PARTICLE_SPECS[activeKind];

    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      p.phase += dt * 1.6 * speed;
      p.x += (p.vx + Math.sin(p.phase) * 7) * dt * speed;
      p.y += p.vy * dt * speed;
      // Fricción suave hacia velocidad base
      p.vx *= 0.985;
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;
      if (p.y < -12) p.y = h + 12;
      if (p.y > h + 12) p.y = -12;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      if (activeKind === "burbujas") {
        ctx.strokeStyle = `rgb(${spec.defaultColor} / ${p.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.fillStyle = `rgb(255 255 255 / ${(p.alpha * 0.35).toFixed(2)})`;
        ctx.fill();
      } else {
        ctx.fillStyle = `rgb(${spec.defaultColor} / ${p.alpha.toFixed(2)})`;
        ctx.fill();
      }
    }

    rafId = requestAnimationFrame(renderFrame);
  };

  const start = () => {
    if (rafId || opts.lowPower || opts.paused || activeKind === "none" || isReducedMotion()) return;
    lastTs = 0;
    rafId = requestAnimationFrame(renderFrame);
  };

  const stop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (ctx && (opts.lowPower || activeKind === "none")) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const onVisibility = () => {
    if (document.hidden) stop();
    else start();
  };

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", onVisibility);
  }

  seedParticles();
  start();

  return {
    update(patch) {
      if (patch.kind) activeKind = patch.kind;
      opts = { ...opts, ...patch };
      stop();
      seedParticles();
      start();
    },
    injectImpulse(x, y, vx, vy, burstCount = 6) {
      if (opts.lowPower || opts.paused || activeKind === "none" || isReducedMotion()) return;
      const spec = PARTICLE_SPECS[activeKind];
      const [minR, maxR] = spec.sizeRangePx;
      for (let i = 0; i < burstCount; i += 1) {
        const spread = (i / Math.max(1, burstCount) - 0.5) * 32;
        particles.push({
          x: x + spread * 0.4,
          y: y + ((i % 3) - 1) * 5,
          vx: vx * 0.25 + spread,
          vy: spec.driftY * 1.35 + vy * 0.15,
          r: minR + ((i * 0.31) % 1) * (maxR - minR),
          alpha: 0.72,
          phase: i,
        });
      }
      if (particles.length > 140) {
        particles.splice(0, particles.length - 140);
      }
      start();
    },
    destroy() {
      stop();
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibility);
      }
    },
  };
}
