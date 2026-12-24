"use client";

/**
 * <LensRig /> — Control óptico de Bokeh (apertura f-stop, plano focal,
 * tilt-shift, falloff, hojas de diafragma y foco por cursor). Sin motion blur.
 */
import { BOKEH_MODES, type BokehConfig, type BokehModeId } from "../../../../engines/bokeh/index.ts";

export interface LensRigProps {
  config: BokehConfig;
  lowPower?: boolean;
  onChange: (patch: Partial<BokehConfig>) => void;
  className?: string;
}

export function LensRig({ config, lowPower = false, onChange, className = "" }: LensRigProps) {
  return (
    <section
      data-component="lens-rig"
      aria-label="LensRig — Control óptico Bokeh"
      className={`nui-adaptive-container nui-surface nui-adaptive-pad space-y-4 ${className}`}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-[var(--nui-fg)]">
            Bokeh · Enfoque y desenfoque de lente
          </h3>
          <p className="text-xs text-[var(--nui-fg-muted)]">
            Apertura f/{config.aperture.toFixed(1)} · plano {Math.round(config.focalPlane * 100)}% · caída {config.falloff.toFixed(2)}
          </p>
        </div>
        <button
          type="button"
          aria-pressed={config.enabled && !lowPower}
          disabled={lowPower}
          onClick={() => onChange({ enabled: !config.enabled })}
          className="nui-btn border border-[var(--nui-border-strong)] px-3 text-xs font-medium"
        >
          {lowPower ? "Desactivado (Bajo consumo)" : config.enabled ? "Bokeh activo" : "Activar Bokeh"}
        </button>
      </header>

      <div className="flex flex-wrap gap-1.5">
        {BOKEH_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={config.mode === m.id}
            disabled={lowPower}
            onClick={() => onChange({ enabled: true, mode: m.id as BokehModeId, ...m.defaults })}
            className="nui-btn border px-3 text-xs"
            style={{
              backgroundColor: config.mode === m.id ? "var(--nui-accent-container)" : "transparent",
              color: config.mode === m.id ? "var(--nui-on-accent-container)" : "var(--nui-fg)",
              borderColor: "var(--nui-border)",
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs">
          <span className="flex justify-between font-mono">
            <span>Apertura (f-stop)</span>
            <span>f/{config.aperture.toFixed(1)}</span>
          </span>
          <input
            type="range"
            min={1.2}
            max={16}
            step={0.2}
            value={config.aperture}
            disabled={lowPower}
            onChange={(e) => onChange({ aperture: Number(e.target.value) })}
            className="min-h-[44px] w-full"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="flex justify-between font-mono">
            <span>Plano focal</span>
            <span>{Math.round(config.focalPlane * 100)}%</span>
          </span>
          <input
            type="range"
            min={0.05}
            max={0.95}
            step={0.02}
            value={config.focalPlane}
            disabled={lowPower}
            onChange={(e) => onChange({ focalPlane: Number(e.target.value) })}
            className="min-h-[44px] w-full"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="flex justify-between font-mono">
            <span>Banda tilt-shift</span>
            <span>{Math.round(config.focalBand * 100)}%</span>
          </span>
          <input
            type="range"
            min={0.12}
            max={0.85}
            step={0.02}
            value={config.focalBand}
            disabled={lowPower}
            onChange={(e) => onChange({ focalBand: Number(e.target.value) })}
            className="min-h-[44px] w-full"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="flex justify-between font-mono">
            <span>Falloff óptico</span>
            <span>{config.falloff.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0.4}
            max={2.4}
            step={0.05}
            value={config.falloff}
            disabled={lowPower}
            onChange={(e) => onChange({ falloff: Number(e.target.value) })}
            className="min-h-[44px] w-full"
          />
        </label>
      </div>
    </section>
  );
}
