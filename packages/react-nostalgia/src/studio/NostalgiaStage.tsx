"use client";

/**
 * <NostalgiaStage /> — Contenedor de escena con presupuesto de GPU,
 * fallback automático ante caída sostenida de FPS, control de Bajo consumo
 * y telemetría simple de FPS / modo.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNostalgiaContext } from "../capabilities/NostalgiaProvider.tsx";

export interface NostalgiaStageProps {
  title?: string;
  /** Presupuesto máximo de superficies ópticas activas */
  gpuBudget?: "full" | "balanced" | "eco";
  /** Umbral mínimo de FPS antes de sugerir/activar degradación automática */
  minFpsThreshold?: number;
  lowPower?: boolean;
  onLowPowerChange?: (lowPower: boolean) => void;
  showTelemetry?: boolean;
  className?: string;
  children: ReactNode;
}

export function NostalgiaStage({
  title = "Escena Nostalgia",
  gpuBudget = "balanced",
  minFpsThreshold = 34,
  lowPower: controlledLowPower,
  onLowPowerChange,
  showTelemetry = true,
  className = "",
  children,
}: NostalgiaStageProps) {
  const ctx = useNostalgiaContext();
  const [autoFallback, setAutoFallback] = useState(false);
  const [fps, setFps] = useState<number>(60);
  const lowFramesRef = useRef(0);

  const effectiveLowPower = Boolean(
    controlledLowPower ?? ctx?.lowPower ?? autoFallback,
  );

  useEffect(() => {
    if (effectiveLowPower || typeof window === "undefined") return;
    let rafId = 0;
    let frames = 0;
    let lastSample = performance.now();

    const tick = (now: number) => {
      frames += 1;
      const elapsed = now - lastSample;
      if (elapsed >= 750) {
        const measured = Math.round((frames * 1000) / elapsed);
        setFps(measured);
        if (measured < minFpsThreshold) {
          lowFramesRef.current += 1;
          if (lowFramesRef.current >= 3) {
            setAutoFallback(true);
            onLowPowerChange?.(true);
            return;
          }
        } else {
          lowFramesRef.current = 0;
        }
        frames = 0;
        lastSample = now;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [effectiveLowPower, minFpsThreshold, onLowPowerChange]);

  const toggleLowPower = () => {
    const next = !effectiveLowPower;
    setAutoFallback(next);
    if (onLowPowerChange) onLowPowerChange(next);
    else ctx?.setLowPower(next);
  };

  return (
    <section
      data-component="nostalgia-stage"
      data-gpu-budget={effectiveLowPower ? "eco" : gpuBudget}
      data-nostalgia-low-power={effectiveLowPower ? "true" : "false"}
      aria-label={title}
      className={`nui-adaptive-container nui-surface relative overflow-hidden ${className}`}
    >
      {showTelemetry ? (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--nui-border)] px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-mono text-[var(--nui-fg-muted)]">
            <strong className="font-sans text-[var(--nui-fg)]">{title}</strong>
            <span aria-live="polite">
              {effectiveLowPower ? "Modo sin efectos ópticos" : `${fps} FPS · GPU ${gpuBudget}`}
            </span>
          </div>
          <button
            type="button"
            onClick={toggleLowPower}
            aria-pressed={effectiveLowPower}
            className="nui-btn inline-flex min-h-[44px] items-center gap-2 border border-[var(--nui-border-strong)] px-3 text-xs font-medium text-[var(--nui-fg)]"
          >
            {effectiveLowPower ? "Reactivar efectos ópticos" : "Bajo consumo / Sin efectos ópticos"}
          </button>
        </header>
      ) : null}
      <div className="nui-adaptive-pad relative">{children}</div>
    </section>
  );
}
