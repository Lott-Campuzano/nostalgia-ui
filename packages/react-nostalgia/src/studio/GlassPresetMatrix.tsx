"use client";

/**
 * <GlassPresetMatrix /> — Inspector y editor vivo de los 24 acabados editables
 * de Liquid Glass (IOR, blur, tinte, borde, radio, cromática y especular).
 */
import {
  getGlassFinishSpec,
  LIQUID_GLASS_PRESETS,
  type EditableGlassOverrides,
  type GlassPresetId,
} from "../../../../src/glass/index.ts";

export interface GlassPresetMatrixProps {
  enabled: boolean;
  preset: GlassPresetId;
  overrides?: EditableGlassOverrides;
  lowPower?: boolean;
  onChange: (next: { enabled: boolean; preset: GlassPresetId; overrides: EditableGlassOverrides }) => void;
  className?: string;
}

export function GlassPresetMatrix({
  enabled,
  preset,
  overrides = {},
  lowPower = false,
  onChange,
  className = "",
}: GlassPresetMatrixProps) {
  const spec = getGlassFinishSpec(preset, overrides);

  const patchOverride = (patch: Partial<EditableGlassOverrides>) => {
    onChange({ enabled, preset, overrides: { ...overrides, ...patch } });
  };

  return (
    <section
      data-component="glass-preset-matrix"
      aria-label="Liquid Glass — 24 acabados editables"
      className={`nui-adaptive-container nui-surface nui-adaptive-pad space-y-4 ${className}`}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-[var(--nui-fg)]">
            Liquid Glass · 24 acabados editables
          </h3>
          <p className="text-xs text-[var(--nui-fg-muted)]">{spec.description}</p>
        </div>
        <button
          type="button"
          aria-pressed={enabled && !lowPower}
          disabled={lowPower}
          onClick={() => onChange({ enabled: !enabled, preset, overrides })}
          className="nui-btn border border-[var(--nui-border-strong)] px-3 text-xs font-medium"
        >
          {lowPower ? "Desactivado (Bajo consumo)" : enabled ? "Cristal activo" : "Activar cristal"}
        </button>
      </header>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {LIQUID_GLASS_PRESETS.map((item) => {
          const active = item.id === preset;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ enabled: true, preset: item.id, overrides: {} })}
              className="min-h-[44px] rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors"
              style={{
                backgroundColor: active ? "var(--nui-accent-container)" : "var(--nui-surface-2)",
                color: active ? "var(--nui-on-accent-container)" : "var(--nui-fg)",
                borderColor: active ? "var(--nui-accent)" : "var(--nui-border)",
              }}
            >
              <span className="block truncate font-medium">{item.label}</span>
              <span className="font-mono text-[10px] opacity-75">IOR {item.ior.toFixed(2)}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs">
          <span className="flex justify-between font-mono">
            <span>IOR (Snell)</span>
            <span>{spec.ior.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={1.25}
            max={1.72}
            step={0.01}
            value={spec.ior}
            disabled={lowPower}
            onChange={(e) => patchOverride({ ior: Number(e.target.value) })}
            className="min-h-[44px] w-full"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="flex justify-between font-mono">
            <span>Desenfoque (blur)</span>
            <span>{spec.blurPx}px</span>
          </span>
          <input
            type="range"
            min={0}
            max={34}
            step={1}
            value={spec.blurPx}
            disabled={lowPower}
            onChange={(e) => patchOverride({ blurPx: Number(e.target.value) })}
            className="min-h-[44px] w-full"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="flex justify-between font-mono">
            <span>Opacidad tinte</span>
            <span>{Math.round(spec.tintAlpha * 100)}%</span>
          </span>
          <input
            type="range"
            min={0.05}
            max={0.85}
            step={0.01}
            value={spec.tintAlpha}
            disabled={lowPower}
            onChange={(e) => patchOverride({ tintAlpha: Number(e.target.value) })}
            className="min-h-[44px] w-full"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="flex justify-between font-mono">
            <span>Borde / Radio</span>
            <span>
              {Math.round(spec.borderAlpha * 100)}% · {spec.radiusPx}px
            </span>
          </span>
          <input
            type="range"
            min={4}
            max={44}
            step={1}
            value={spec.radiusPx}
            disabled={lowPower}
            onChange={(e) => patchOverride({ radiusPx: Number(e.target.value) })}
            className="min-h-[44px] w-full"
          />
        </label>
      </div>
    </section>
  );
}
