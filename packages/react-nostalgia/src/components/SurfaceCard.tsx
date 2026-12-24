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

export interface SurfaceCardProps extends StatefulProps, NostalgiaCapabilityProps {
  header?: ReactNode;
  footer?: ReactNode;
  interactive?: boolean;
  className?: string;
  children?: ReactNode;
}

export function SurfaceCard(props: SurfaceCardProps) {
  const { caps, rest } = splitCapabilityProps(props);
  const { header, footer, interactive = false, className = "", children, ...stateful } = rest;

  const ref = useRef<HTMLElement | null>(null);
  const resolved = useResolvedCapabilities(caps, ref);
  const reduced = Boolean(useReducedMotion() || resolved.effectiveReducedMotion);
  const state = resolveComponentState(stateful);

  return (
    <motion.article
      ref={ref}
      data-component="surface-card"
      data-state={state}
      aria-busy={state === "loading" || undefined}
      whileHover={interactive && !reduced && state !== "disabled" ? { y: -2 } : undefined}
      transition={resolved.spring}
      onPointerMove={resolved.onPointerMoveVelocity}
      onPointerLeave={resolved.onPointerLeaveVelocity}
      className={`nui-adaptive-container nui-surface overflow-hidden ${className}`}
      style={{
        backgroundColor: "rgb(var(--nui-surface-rgb) / var(--nui-opacity, 0.94))",
        borderRadius: "var(--nui-radius)",
        ...resolved.wrapperStyle,
      }}
      {...resolved.dataAttrs}
    >
      <CapabilityOverlays resolved={resolved} />
      <div className="relative z-10">
        {header ? (
          <div data-slot="header" className="nui-adaptive-pad border-b border-[var(--nui-border)]">
            {header}
          </div>
        ) : null}
        <div data-slot="body" className="nui-adaptive-pad">
          {state === "empty" ? (
            <p className="text-sm text-[var(--nui-fg-muted)]">
              {stateful.emptyLabel ?? "Sin contenido disponible."}
            </p>
          ) : state === "loading" ? (
            <p role="status" className="text-sm text-[var(--nui-fg-muted)]">
              Cargando…
            </p>
          ) : (
            children
          )}
          {typeof stateful.error === "string" && stateful.error ? (
            <p role="alert" className="mt-2 text-xs text-[var(--nui-error)]">
              {stateful.error}
            </p>
          ) : null}
        </div>
        {footer ? (
          <div data-slot="footer" className="nui-adaptive-pad border-t border-[var(--nui-border)]">
            {footer}
          </div>
        ) : null}
      </div>
    </motion.article>
  );
}
