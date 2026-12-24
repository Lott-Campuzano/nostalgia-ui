"use client";

/**
 * <SerifaResolver /> — Selector de 1 fuente semilla que autocompleta
 * máximo 3 familias (display, sans, mono) mediante grafo de compatibilidad,
 * fallbacks seguros y ajustes métricos.
 */
import { useMemo } from "react";
import {
  resolveSerifaFromSeed,
  SERIFA_FONT_GRAPH,
  type FontMood,
  type SerifaResolvedSystem,
} from "../../../../selectors/serifa/index.ts";

export interface SerifaResolverProps {
  seedFont: string;
  mood?: FontMood;
  onSeedFontChange: (seed: string) => void;
  onResolved?: (system: SerifaResolvedSystem) => void;
  className?: string;
}

export function SerifaResolver({
  seedFont,
  mood = "editorial",
  onSeedFontChange,
  className = "",
}: SerifaResolverProps) {
  const resolved = useMemo(
    () => resolveSerifaFromSeed(seedFont || "Fraunces", { mood }),
    [seedFont, mood],
  );

  return (
    <section
      data-component="serifa-resolver"
      data-font-preset={resolved.presetId}
      aria-label="Serifa Resolver — Grafo tipográfico desde una semilla"
      className={`nui-adaptive-container nui-surface nui-adaptive-pad space-y-4 ${className}`}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-[var(--nui-fg)]">
            Serifa · 1 semilla → máx. 3 familias
          </h3>
          <p className="text-xs text-[var(--nui-fg-muted)]">{resolved.rationale}</p>
        </div>
        <span className="rounded-full border border-[var(--nui-border)] px-2.5 py-1 font-mono text-xs">
          Afinidad {resolved.compatibilityScore}/100
        </span>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="serifa-seed-select" className="mb-1 block text-xs font-semibold text-[var(--nui-fg-muted)]">
            Fuente semilla
          </label>
          <select
            id="serifa-seed-select"
            value={seedFont}
            onChange={(e) => onSeedFontChange(e.target.value)}
            className="nui-input w-full border border-[var(--nui-border-strong)] bg-[var(--nui-surface)] px-3 text-sm text-[var(--nui-fg)]"
          >
            {SERIFA_FONT_GRAPH.map((node) => (
              <option key={node.id} value={node.family}>
                {node.family} ({node.category} · x-h {node.metrics.xHeight.toFixed(2)})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="serifa-seed-custom" className="mb-1 block text-xs font-semibold text-[var(--nui-fg-muted)]">
            O escribe cualquier familia
          </label>
          <input
            id="serifa-seed-custom"
            type="text"
            value={seedFont}
            onChange={(e) => onSeedFontChange(e.target.value)}
            placeholder="Ej. Fraunces, Space Grotesk, Newsreader"
            className="nui-input w-full border border-[var(--nui-border-strong)] bg-[var(--nui-surface)] px-3 text-sm text-[var(--nui-fg)]"
          />
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {(
          [
            ["Display", resolved.roles.display],
            ["Interfaz / Sans", resolved.roles.sans],
            ["Monoespaciada", resolved.roles.mono],
          ] as const
        ).map(([roleLabel, node]) => (
          <div
            key={roleLabel}
            className="rounded-lg border border-[var(--nui-border)] bg-[var(--nui-surface-2)] p-3"
          >
            <span className="font-mono text-[10px] uppercase text-[var(--nui-fg-muted)]">
              {roleLabel}
            </span>
            <p className="mt-1 text-base font-bold" style={{ fontFamily: node.fallbackStack }}>
              {node.family}
            </p>
            <p className="mt-1 font-mono text-[10px] text-[var(--nui-fg-muted)]">
              x-h {node.metrics.xHeight.toFixed(2)} · size-adjust {node.metrics.sizeAdjustPct}%
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
