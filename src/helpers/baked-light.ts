/**
 * Nostalgia Helpers — `bakedLight(preset, intensity, options?)`
 *
 * Pre-renderiza fenómenos ópticos sin shaders pesados ni Three.js:
 * reflexión/Fresnel, refracción, dispersión/aberración en bordes, difracción,
 * interferencia de película delgada, caústicas, bloom con umbral y oclusión ambiental (AO).
 * Se degrada a cero coste en `lowPower` o `prefers-reduced-transparency`.
 */

export type BakedLightPreset =
  | "none"
  | "fresnel"
  | "refraction"
  | "dispersion"
  | "diffraction"
  | "interference"
  | "caustics"
  | "bloom"
  | "ao"
  | "studio"
  | "window-sun"
  | "neon-rain"
  | "architectural";

export interface BakedLightChannels {
  fresnel: number;
  refraction: number;
  dispersion: number;
  diffraction: number;
  interference: number;
  caustics: number;
  bloom: number;
  bloomThreshold: number;
  ao: number;
  angleDeg: number;
}

export interface BakedLightOptions extends Partial<BakedLightChannels> {
  lowPower?: boolean;
  tintHex?: string;
}

export interface BakedLightResult {
  preset: BakedLightPreset;
  intensity: number;
  active: boolean;
  channels: BakedLightChannels;
  cssVars: Record<string, string>;
  overlayStyle: Record<string, string>;
  boxShadow: string;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export const BAKED_LIGHT_PRESETS: Record<BakedLightPreset, BakedLightChannels> = {
  none: { fresnel: 0, refraction: 0, dispersion: 0, diffraction: 0, interference: 0, caustics: 0, bloom: 0, bloomThreshold: 0.78, ao: 0, angleDeg: -38 },
  fresnel: { fresnel: 0.85, refraction: 0.15, dispersion: 0.1, diffraction: 0, interference: 0, caustics: 0, bloom: 0.1, bloomThreshold: 0.78, ao: 0.2, angleDeg: -36 },
  refraction: { fresnel: 0.55, refraction: 0.9, dispersion: 0.35, diffraction: 0, interference: 0.1, caustics: 0.3, bloom: 0.15, bloomThreshold: 0.75, ao: 0.15, angleDeg: -42 },
  dispersion: { fresnel: 0.5, refraction: 0.65, dispersion: 0.92, diffraction: 0.2, interference: 0.25, caustics: 0.2, bloom: 0.18, bloomThreshold: 0.72, ao: 0.15, angleDeg: -30 },
  diffraction: { fresnel: 0.4, refraction: 0.2, dispersion: 0.45, diffraction: 0.9, interference: 0.35, caustics: 0, bloom: 0.35, bloomThreshold: 0.68, ao: 0.1, angleDeg: -22 },
  interference: { fresnel: 0.65, refraction: 0.3, dispersion: 0.4, diffraction: 0.25, interference: 0.95, caustics: 0.15, bloom: 0.2, bloomThreshold: 0.74, ao: 0.15, angleDeg: -48 },
  caustics: { fresnel: 0.45, refraction: 0.7, dispersion: 0.45, diffraction: 0.15, interference: 0.2, caustics: 0.95, bloom: 0.28, bloomThreshold: 0.7, ao: 0.25, angleDeg: -34 },
  bloom: { fresnel: 0.35, refraction: 0.1, dispersion: 0.15, diffraction: 0.25, interference: 0, caustics: 0, bloom: 0.92, bloomThreshold: 0.62, ao: 0.15, angleDeg: -45 },
  ao: { fresnel: 0.15, refraction: 0, dispersion: 0, diffraction: 0, interference: 0, caustics: 0, bloom: 0, bloomThreshold: 0.85, ao: 0.92, angleDeg: -90 },
  studio: { fresnel: 0.6, refraction: 0.25, dispersion: 0.18, diffraction: 0.12, interference: 0.14, caustics: 0.15, bloom: 0.22, bloomThreshold: 0.75, ao: 0.42, angleDeg: -38 },
  "window-sun": { fresnel: 0.72, refraction: 0.6, dispersion: 0.48, diffraction: 0.32, interference: 0.22, caustics: 0.75, bloom: 0.45, bloomThreshold: 0.68, ao: 0.35, angleDeg: -26 },
  "neon-rain": { fresnel: 0.75, refraction: 0.45, dispersion: 0.68, diffraction: 0.58, interference: 0.48, caustics: 0.35, bloom: 0.78, bloomThreshold: 0.58, ao: 0.45, angleDeg: -140 },
  architectural: { fresnel: 0.35, refraction: 0.1, dispersion: 0.05, diffraction: 0, interference: 0, caustics: 0.1, bloom: 0.08, bloomThreshold: 0.82, ao: 0.78, angleDeg: -18 },
};

export function bakedLight(
  preset: BakedLightPreset = "studio",
  intensity = 0.65,
  options: BakedLightOptions = {},
): BakedLightResult {
  const scale = clamp(intensity, 0, 1);
  const base = BAKED_LIGHT_PRESETS[preset] ?? BAKED_LIGHT_PRESETS.studio;
  const active = !options.lowPower && preset !== "none" && scale > 0.01;

  const ch: BakedLightChannels = {
    fresnel: clamp((options.fresnel ?? base.fresnel) * scale, 0, 1),
    refraction: clamp((options.refraction ?? base.refraction) * scale, 0, 1),
    dispersion: clamp((options.dispersion ?? base.dispersion) * scale, 0, 1),
    diffraction: clamp((options.diffraction ?? base.diffraction) * scale, 0, 1),
    interference: clamp((options.interference ?? base.interference) * scale, 0, 1),
    caustics: clamp((options.caustics ?? base.caustics) * scale, 0, 1),
    bloom: clamp((options.bloom ?? base.bloom) * scale, 0, 1),
    bloomThreshold: clamp(options.bloomThreshold ?? base.bloomThreshold, 0.3, 0.95),
    ao: clamp((options.ao ?? base.ao) * scale, 0, 1),
    angleDeg: options.angleDeg ?? base.angleDeg,
  };

  if (!active) {
    return {
      preset,
      intensity: 0,
      active: false,
      channels: { ...BAKED_LIGHT_PRESETS.none },
      cssVars: {
        "--nui-light-fresnel": "0",
        "--nui-light-bloom": "0",
        "--nui-light-ao": "0",
      },
      overlayStyle: { opacity: "0", backgroundImage: "none" },
      boxShadow: "none",
    };
  }

  const layers: string[] = [];

  // 1. Reflexión / Fresnel direccional
  if (ch.fresnel > 0.02) {
    layers.push(
      `linear-gradient(${Math.round(ch.angleDeg + 180)}deg, rgb(255 255 255 / ${(ch.fresnel * 0.34).toFixed(3)}) 0%, transparent 42%, rgb(255 255 255 / ${(ch.fresnel * 0.14).toFixed(3)}) 100%)`,
    );
  }
  // 2. Interferencia de película delgada (iridiscencia controlada)
  if (ch.interference > 0.02) {
    layers.push(
      `conic-gradient(from ${Math.round(ch.angleDeg)}deg at 78% 18%, rgb(255 86 180 / ${(ch.interference * 0.18).toFixed(3)}), rgb(70 218 255 / ${(ch.interference * 0.18).toFixed(3)}), rgb(255 220 92 / ${(ch.interference * 0.15).toFixed(3)}), rgb(130 255 184 / ${(ch.interference * 0.15).toFixed(3)}), rgb(255 86 180 / ${(ch.interference * 0.18).toFixed(3)}))`,
    );
  }
  // 3. Caústicas enfocadas
  if (ch.caustics > 0.02) {
    layers.push(
      `radial-gradient(ellipse 46% 24% at 32% 78%, rgb(255 252 220 / ${(ch.caustics * 0.32).toFixed(3)}), transparent 72%)`,
      `radial-gradient(ellipse 30% 16% at 70% 24%, rgb(175 235 255 / ${(ch.caustics * 0.24).toFixed(3)}), transparent 70%)`,
    );
  }
  // 4. Difracción en haz / estrías estelares
  if (ch.diffraction > 0.02) {
    layers.push(
      `repeating-linear-gradient(${Math.round(ch.angleDeg + 45)}deg, transparent 0 11px, rgb(255 255 255 / ${(ch.diffraction * 0.12).toFixed(3)}) 11px 12px, transparent 12px 28px)`,
    );
  }
  // 5. Bloom con umbral
  const bloomBoost = Math.max(0, ch.bloom * (1.25 - ch.bloomThreshold));
  if (bloomBoost > 0.02) {
    layers.push(
      `radial-gradient(circle at 26% 18%, rgb(255 255 255 / ${(bloomBoost * 0.45).toFixed(3)}), transparent 60%)`,
    );
  }

  const shadows: string[] = [];
  if (ch.fresnel > 0.02) {
    shadows.push(`inset 0 1px 0 rgb(255 255 255 / ${(ch.fresnel * 0.55).toFixed(2)})`);
  }
  if (ch.dispersion > 0.02) {
    const px = (ch.dispersion * 2.6).toFixed(2);
    const a = (ch.dispersion * 0.36).toFixed(2);
    shadows.push(`-${px}px 0 0 rgb(255 72 112 / ${a})`, `${px}px 0 0 rgb(52 194 255 / ${a})`);
  }
  if (bloomBoost > 0.02) {
    shadows.push(`0 0 ${Math.round(bloomBoost * 42)}px rgb(var(--pigmento-primary-rgb, 110 130 255) / ${(bloomBoost * 0.42).toFixed(2)})`);
  }
  if (ch.ao > 0.02) {
    shadows.push(
      `inset 0 -${Math.round(2 + ch.ao * 10)}px ${Math.round(8 + ch.ao * 18)}px rgb(0 0 0 / ${(ch.ao * 0.24).toFixed(2)})`,
      `0 ${Math.round(4 + ch.ao * 14)}px ${Math.round(12 + ch.ao * 26)}px rgb(0 0 0 / ${(ch.ao * 0.26).toFixed(2)})`,
    );
  }

  const boxShadow = shadows.length > 0 ? shadows.join(", ") : "none";

  return {
    preset,
    intensity: scale,
    active: true,
    channels: ch,
    cssVars: {
      "--nui-light-fresnel": ch.fresnel.toFixed(2),
      "--nui-light-refraction": ch.refraction.toFixed(2),
      "--nui-light-dispersion": ch.dispersion.toFixed(2),
      "--nui-light-diffraction": ch.diffraction.toFixed(2),
      "--nui-light-interference": ch.interference.toFixed(2),
      "--nui-light-caustics": ch.caustics.toFixed(2),
      "--nui-light-bloom": ch.bloom.toFixed(2),
      "--nui-light-ao": ch.ao.toFixed(2),
      "--nui-light-angle": `${Math.round(ch.angleDeg)}deg`,
    },
    overlayStyle: {
      opacity: "1",
      backgroundImage: layers.length > 0 ? layers.join(", ") : "none",
      mixBlendMode: ch.bloom > 0.45 ? "screen" : "normal",
    },
    boxShadow,
  };
}
