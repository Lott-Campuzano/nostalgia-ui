"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  CapabilityOverlays,
  splitCapabilityProps,
  useResolvedCapabilities,
} from "../capabilities/CapabilitySurface.tsx";
import {
  resolveComponentState,
  type NostalgiaCapabilityProps,
  type StatefulProps,
} from "../types.ts";

export interface PlayerBarProps extends StatefulProps, NostalgiaCapabilityProps {
  title: string;
  subtitle?: string;
  artworkSrc?: string | null;
  artworkAlt?: string;
  playing: boolean;
  progress?: number;
  onTogglePlay: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  telemetrySlot?: ReactNode;
  className?: string;
}

export function PlayerBar(props: PlayerBarProps) {
  const { caps, rest } = splitCapabilityProps(props);
  const {
    title,
    subtitle,
    artworkSrc,
    artworkAlt,
    playing,
    progress = 0,
    onTogglePlay,
    onPrevious,
    onNext,
    telemetrySlot,
    className = "",
    ...stateful
  } = rest;

  const ref = useRef<HTMLElement | null>(null);
  const resolved = useResolvedCapabilities(caps, ref);
  const reduced = Boolean(useReducedMotion() || resolved.effectiveReducedMotion);
  const state = resolveComponentState(stateful);
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <section
      ref={ref}
      data-component="player-bar"
      data-state={state}
      aria-busy={state === "loading" || undefined}
      aria-label={`Reproductor: ${title}`}
      onPointerMove={resolved.onPointerMoveVelocity}
      onPointerLeave={resolved.onPointerLeaveVelocity}
      className={`nui-adaptive-container nui-surface nui-adaptive-pad overflow-hidden ${className}`}
      style={{
        backgroundColor: "rgb(var(--nui-surface-rgb) / var(--nui-opacity, 0.94))",
        borderRadius: "var(--nui-radius)",
        ...resolved.wrapperStyle,
      }}
      {...resolved.dataAttrs}
    >
      <CapabilityOverlays resolved={resolved} />
      <div className="relative z-10">
        {state === "empty" ? (
          <p className="py-4 text-center text-sm text-[var(--nui-fg-muted)]">
            {stateful.emptyLabel ?? "Sin pista cargada."}
          </p>
        ) : (
          <div className="nui-adaptive-stack flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 flex-1 items-center gap-3.5">
              <div
                data-slot="artwork"
                data-ui-media="true"
                className="nui-media h-14 w-14 shrink-0 border border-[var(--nui-border)] bg-[var(--nui-surface-2)]"
                style={{ borderRadius: "var(--nui-radius-media)" }}
              >
                {artworkSrc ? (
                  <img
                    src={artworkSrc}
                    alt={artworkAlt ?? `Portada de ${title}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="grid h-full w-full place-items-center font-display text-sm font-bold text-[var(--nui-fg-muted)]">
                    N
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base font-bold text-[var(--nui-fg)]">{title}</p>
                {subtitle ? (
                  <p className="truncate text-xs text-[var(--nui-fg-muted)]">{subtitle}</p>
                ) : null}
                <div
                  role="progressbar"
                  aria-label="Progreso de reproducción"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={clamped}
                  className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--nui-surface-3)]"
                >
                  <div
                    className="h-full bg-[var(--nui-accent)] transition-[width] duration-200"
                    style={{ width: `${clamped}%` }}
                  />
                </div>
              </div>
            </div>

            <div data-slot="transport" className="flex items-center gap-2">
              {onPrevious ? (
                <button
                  type="button"
                  disabled={state === "disabled"}
                  onClick={onPrevious}
                  className="nui-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--nui-border-strong)] px-3 text-[var(--nui-fg)]"
                  aria-label="Anterior"
                >
                  ‹
                </button>
              ) : null}
              <motion.button
                type="button"
                disabled={state === "disabled"}
                whileTap={reduced ? undefined : { scale: 0.94 }}
                transition={resolved.spring}
                onClick={onTogglePlay}
                aria-pressed={playing}
                className="nui-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center bg-[var(--nui-accent)] px-4 font-semibold text-[var(--nui-on-accent)]"
                style={{ borderRadius: "var(--nui-radius-btn)" }}
                aria-label={playing ? "Pausar" : "Reproducir"}
              >
                {state === "loading" ? "…" : playing ? "❚❚" : "▶"}
              </motion.button>
              {onNext ? (
                <button
                  type="button"
                  disabled={state === "disabled"}
                  onClick={onNext}
                  className="nui-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--nui-border-strong)] px-3 text-[var(--nui-fg)]"
                  aria-label="Siguiente"
                >
                  ›
                </button>
              ) : null}
            </div>

            {telemetrySlot ? <div data-slot="telemetry">{telemetrySlot}</div> : null}
          </div>
        )}
        {typeof stateful.error === "string" && stateful.error ? (
          <p role="alert" className="mt-2 text-xs font-medium text-[var(--nui-error)]">
            {stateful.error}
          </p>
        ) : null}
      </div>
    </section>
  );
}
