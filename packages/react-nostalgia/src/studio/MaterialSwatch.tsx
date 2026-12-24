"use client";

/**
 * <MaterialSwatch /> — Muestra interactiva de superficies tileables (`materialSurface`)
 * con control de grano, rugosidad, humedad, ángulo de luz y fallback sólido en bajo consumo.
 */
import { useMemo, type CSSProperties } from "react";
import {
  MATERIAL_CATALOG,
  materialSurface,
  type MaterialSurfaceKind,
  type MaterialSurfaceOptions,
} from "../../../../src/helpers/index.ts";

export interface MaterialSwatchProps extends MaterialSurfaceOptions {
  kind: MaterialSurfaceKind;
  label?: string;
  onSelectKind?: (kind: MaterialSurfaceKind) => void;
  className?: string;
}

export function MaterialSwatch({
  kind,
  label,
  grain,
  tint,
  roughness,
  moisture,
  lightAngle,
  jointAo,
  textureUrl,
  lowPower = false,
  onSelectKind,
  className = "",
}: MaterialSwatchProps) {
  const result = useMemo(
    () =>
      materialSurface(kind, {
        grain,
        tint,
        roughness,
        moisture,
        lightAngle,
        jointAo,
        textureUrl,
        lowPower,
      }),
    [kind, grain, tint, roughness, moisture, lightAngle, jointAo, textureUrl, lowPower],
  );

  const meta = MATERIAL_CATALOG.find((m) => m.id === result.kind);

  return (
    <figure
      data-component="material-swatch"
      data-material={result.kind}
      className={`nui-adaptive-container nui-surface overflow-hidden ${className}`}
    >
      <div
        className="h-36 w-full border-b border-[var(--nui-border)] transition-all"
        style={result.style as CSSProperties}
        aria-label={`Muestra táctil de ${label ?? meta?.label ?? result.kind}`}
      />
      <figcaption className="space-y-2 p-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <strong className="text-[var(--nui-fg)]">{label ?? meta?.label ?? result.kind}</strong>
          <span className="font-mono text-[11px] text-[var(--nui-fg-muted)]">
            {lowPower ? "Fallback sólido" : `Rugosidad ${result.effectiveRoughness}`}
          </span>
        </div>
        {meta ? <p className="text-[var(--nui-fg-muted)]">{meta.recommendedUse}</p> : null}
        {onSelectKind ? (
          <div className="flex flex-wrap gap-1 pt-1">
            {MATERIAL_CATALOG.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={m.id === result.kind}
                onClick={() => onSelectKind(m.id)}
                className="min-h-[36px] rounded border border-[var(--nui-border)] px-2 text-[11px]"
                style={{
                  backgroundColor: m.id === result.kind ? "var(--nui-accent-container)" : "transparent",
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        ) : null}
      </figcaption>
    </figure>
  );
}
