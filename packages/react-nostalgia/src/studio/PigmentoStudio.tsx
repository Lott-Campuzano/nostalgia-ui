"use client";

/**
 * <PigmentoStudio /> — Editor vivo de 1 o varios acentos → Material You Expressive
 * (modos claro/oscuro reactivos + 12 pasos OKLCH + 5 acentos + matriz WCAG 2.1 AA / APCA).
 */
import { useMemo, useState } from "react";
import {
  exportPigmentoCss,
  generateMaterialExpressiveTheme,
  type ColorMode,
  type ContrastTier,
  type ExpressiveVariant,
  type ReactivePigmentoTheme,
} from "../../../../engines/pigmento/index.ts";

export interface PigmentoStudioProps {
  accents: string[];
  mode: ColorMode;
  variant?: ExpressiveVariant;
  contrast?: ContrastTier;
  onAccentsChange: (accents: string[]) => void;
  onModeChange: (mode: ColorMode) => void;
  onVariantChange?: (variant: ExpressiveVariant) => void;
  onContrastChange?: (contrast: ContrastTier) => void;
  onThemeResolved?: (theme: ReactivePigmentoTheme) => void;
  className?: string;
}

const VARIANTS: readonly ExpressiveVariant[] = [
  "expressive",
  "tonal-spot",
  "vibrant",
  "neutral",
  "fidelity",
];

export function PigmentoStudio({
  accents,
  mode,
  variant = "expressive",
  contrast = "standard",
  onAccentsChange,
  onModeChange,
  onVariantChange,
  onContrastChange,
  className = "",
}: PigmentoStudioProps) {
  const [copied, setCopied] = useState(false);

  const theme = useMemo(
    () => generateMaterialExpressiveTheme({ accents, variant, contrast }),
    [accents, variant, contrast],
  );

  const activePalette = mode === "dark" ? theme.dark : theme.light;
  const activeAudit = mode === "dark" ? theme.audit.dark : theme.audit.light;

  const updateSeed = (index: number, hex: string) => {
    const next = [...accents];
    next[index] = hex;
    onAccentsChange(next);
  };

  const addSeed = () => {
    if (accents.length >= 5) return;
    onAccentsChange([...accents, activePalette.accents[accents.length] ?? "#0ea5e9"]);
  };

  const removeSeed = (index: number) => {
    if (accents.length <= 1) return;
    onAccentsChange(accents.filter((_, i) => i !== index));
  };

  const copyCss = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    await navigator.clipboard.writeText(exportPigmentoCss(theme));
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      data-component="pigmento-studio"
      aria-label="Pigmento Studio — Material You Expressive"
      className={`nui-adaptive-container nui-surface nui-adaptive-pad space-y-4 ${className}`}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-[var(--nui-fg)]">
            Pigmento · Material You Expressive
          </h3>
          <p className="text-xs text-[var(--nui-fg-muted)]">
            1 a 5 acentos → claro/oscuro reactivo, 12 pasos OKLCH y matriz WCAG/APCA
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onModeChange(mode === "light" ? "dark" : "light")}
            className="nui-btn border border-[var(--nui-border-strong)] px-3 text-xs font-medium"
          >
            Modo: {mode === "light" ? "Claro" : "Oscuro"}
          </button>
          <button
            type="button"
            onClick={copyCss}
            className="nui-btn border border-[var(--nui-border-strong)] px-3 text-xs font-medium"
          >
            {copied ? "CSS copiado" : "Exportar CSS"}
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        {accents.map((hex, i) => (
          <div key={i} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nui-border)] px-2 py-1">
            <label className="sr-only" htmlFor={`pigmento-seed-${i}`}>
              Color acento {i + 1}
            </label>
            <input
              id={`pigmento-seed-${i}`}
              type="color"
              value={hex}
              onChange={(e) => updateSeed(i, e.target.value)}
              className="h-9 w-9 cursor-pointer border-0 bg-transparent"
            />
            <span className="font-mono text-xs">{hex}</span>
            {accents.length > 1 ? (
              <button
                type="button"
                aria-label={`Quitar acento ${i + 1}`}
                onClick={() => removeSeed(i)}
                className="min-h-[36px] min-w-[36px] px-1.5 text-xs text-[var(--nui-fg-muted)]"
              >
                ×
              </button>
            ) : null}
          </div>
        ))}
        {accents.length < 5 ? (
          <button
            type="button"
            onClick={addSeed}
            className="nui-btn border border-dashed border-[var(--nui-border-strong)] px-3 text-xs"
          >
            + Añadir acento
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {VARIANTS.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={variant === v}
            onClick={() => onVariantChange?.(v)}
            className="nui-btn border px-3 text-xs capitalize"
            style={{
              backgroundColor: variant === v ? "var(--nui-accent-container)" : "transparent",
              color: variant === v ? "var(--nui-on-accent-container)" : "var(--nui-fg)",
              borderColor: "var(--nui-border)",
            }}
          >
            {v}
          </button>
        ))}
        {(["standard", "medium", "high"] as const).map((tier) => (
          <button
            key={tier}
            type="button"
            aria-pressed={contrast === tier}
            onClick={() => onContrastChange?.(tier)}
            className="nui-btn border px-3 font-mono text-xs"
            style={{
              backgroundColor: contrast === tier ? "var(--nui-accent)" : "transparent",
              color: contrast === tier ? "var(--nui-on-accent)" : "var(--nui-fg-muted)",
              borderColor: "var(--nui-border)",
            }}
          >
            {tier}
          </button>
        ))}
      </div>

      {/* 5 acentos complementarios */}
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--nui-fg-muted)]">
          5 acentos armonizados ({mode})
        </p>
        <div className="grid grid-cols-5 gap-2">
          {activePalette.accents.map((hex, i) => (
            <div key={i} className="rounded-lg border border-[var(--nui-border)] p-2 text-center">
              <div className="h-8 w-full rounded" style={{ backgroundColor: hex }} />
              <span className="mt-1 block font-mono text-[10px]">{hex}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Escala perceptual de 12 pasos */}
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--nui-fg-muted)]">
          Escala OKLCH 12 pasos ({mode})
        </p>
        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
          {activePalette.scale12.map((step) => (
            <div
              key={step.step}
              title={`Paso ${step.step}: ${step.role} (${step.hex})`}
              className="rounded border border-[var(--nui-border)] p-1 text-center"
            >
              <div className="h-7 w-full rounded-sm" style={{ backgroundColor: step.hex }} />
              <span className="mt-0.5 block font-mono text-[10px]">{step.step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Matriz WCAG 2.1 AA + APCA */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-[var(--nui-border)] text-[var(--nui-fg-muted)]">
              <th className="py-1.5 pr-2">Par semántico</th>
              <th className="py-1.5 pr-2">WCAG</th>
              <th className="py-1.5 pr-2">APCA |Lc|</th>
              <th className="py-1.5">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--nui-border)]">
            {activeAudit.map((row) => (
              <tr key={row.id}>
                <td className="py-1.5 pr-2 font-sans">{row.label}</td>
                <td className="py-1.5 pr-2">{row.result.wcagRatio}:1</td>
                <td className="py-1.5 pr-2">{row.result.apcaAbs}</td>
                <td className="py-1.5">
                  {row.passes ? "✓ AA + APCA" : "! Ajustar"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
