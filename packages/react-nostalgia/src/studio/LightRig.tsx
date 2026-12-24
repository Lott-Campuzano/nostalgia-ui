"use client";

/**
 * <LightRig /> — Control de fenómenos ópticos de `bakedLight`:
 * reflexión/Fresnel, refracción, dispersión en bordes, difracción,
 * interferencia, caústicas, bloom umbralizado y AO.
 */
import type { BakedLightChannels, BakedLightPreset } from "../../../../src/helpers/index.ts";

export interface LightRigProps {
  preset: BakedLightPreset;
  intensity: number;
  channels: Partial<BakedLightChannels>;
  lowPower?: boolean;
  onChange: (next: {
    preset: BakedLightPreset;
    intensity: number;
    channels: Partial<BakedLightChannels>;
  }) => void;
  className?: string;
}

const PRESETS: readonly { id: BakedLightPreset; label: string }[] = [
  { id: "none", label: "Sin luz" },
  { id: "studio", label: "Estudio" },
  { id: "fresnel", label: "Fresnel" },
  { id: "refraction", label: "Refracción" },
  { id: "dispersion", label: "Dispersión" },
  { id: "diffraction", label: "Difracción" },
  { id: "interference", label: "Interferencia" },
  { id: "caustics", label: "Caústicas" },
  { id: "bloom", label: "Bloom" },
  { id: "ao", label: "AO" },
];

const SLIDERS: readonly { key: keyof BakedLightChannels; label: string }[] = [
  { key: "fresnel", label: "Reflexión / Fresnel" },
  { key: "refraction", label: "Refracción" },
  { key: "dispersion", label: "Dispersión en bordes" },
  { key: "diffraction", label: "Difracción" },
  { key: "interference", label: "Interferencia" },
  { key: "caustics", label: "Caústicas" },
  { key: "bloom", label: "Bloom umbralizado" },
  { key: "ao", label: "Oclusión ambiental (AO)" },
];

export function LightRig({
  preset,
  intensity,
  channels,
  lowPower = false,
  onChange,
  className = "",
}: LightRigProps) {
  return (
    <section
      data-component="light-rig"
      aria-label="LightRig — Fenómenos ópticos bakedLight"
      className={`nui-adaptive-container nui-surface nui-adaptive-pad space-y-4 ${className}`}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-[var(--nui-fg)]">
            LightRig · Fenómenos de luz pre-renderizados
          </h3>
          <p className="text-xs text-[var(--nui-fg-muted)]">
            Intensidad global {Math.round(intensity * 100)}% · preset {preset}
          </p>
        </div>
      </header>

      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={preset === p.id}
            disabled={lowPower}
            onClick={() => onChange({ preset: p.id, intensity, channels: {} })}
            className="nui-btn border px-3 text-xs"
            style={{
              backgroundColor: preset === p.id ? "var(--nui-accent-container)" : "transparent",
              color: preset === p.id ? "var(--nui-on-accent-container)" : "var(--nui-fg)",
              borderColor: "var(--nui-border)",
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {SLIDERS.map(({ key, label }) => {
          const val = Number(channels[key] ?? intensity);
          return (
            <label key={key} className="space-y-1 text-xs">
              <span className="flex justify-between font-mono">
                <span>{label}</span>
                <span>{Math.round(val * 100)}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={val}
                disabled={lowPower}
                onChange={(e) =>
                  onChange({
                    preset: preset === "none" ? "studio" : preset,
                    intensity,
                    channels: { ...channels, [key]: Number(e.target.value) },
                  })
                }
                className="min-h-[44px] w-full"
              />
            </label>
          );
        })}
      </div>
    </section>
  );
}
