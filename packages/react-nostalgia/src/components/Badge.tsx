"use client";

import { useRef, type ReactNode } from "react";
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

export interface BadgeProps extends StatefulProps, NostalgiaCapabilityProps {
  tone?: "neutral" | "accent" | "error" | "success";
  liveStatus?: boolean;
  children: ReactNode;
  className?: string;
}

export function Badge(props: BadgeProps) {
  const { caps, rest } = splitCapabilityProps(props);
  const { tone = "neutral", liveStatus = false, children, className = "", ...stateful } = rest;

  const ref = useRef<HTMLSpanElement | null>(null);
  const resolved = useResolvedCapabilities(caps, ref);
  const state = resolveComponentState(stateful);

  const toneStyle =
    tone === "accent"
      ? {
          backgroundColor: "var(--nui-accent)",
          color: "var(--nui-on-accent)",
          borderColor: "transparent",
        }
      : tone === "error"
        ? {
            backgroundColor: "rgb(var(--nui-error-rgb) / 0.14)",
            color: "var(--nui-error)",
            borderColor: "var(--nui-error)",
          }
        : tone === "success"
          ? {
              backgroundColor: "rgb(var(--nui-success-rgb) / 0.14)",
              color: "var(--nui-success)",
              borderColor: "var(--nui-success)",
            }
          : {
              backgroundColor: "rgb(var(--nui-surface-2-rgb) / var(--nui-opacity, 0.94))",
              color: "var(--nui-fg)",
              borderColor: "var(--nui-border)",
            };

  return (
    <span
      ref={ref}
      role={liveStatus ? "status" : undefined}
      data-component="badge"
      data-tone={tone}
      data-state={state}
      onPointerMove={resolved.onPointerMoveVelocity}
      onPointerLeave={resolved.onPointerLeaveVelocity}
      className={`relative inline-flex items-center gap-1.5 overflow-hidden border px-2.5 py-1 font-mono text-xs font-medium ${className}`}
      style={{
        borderRadius: "999px",
        ...toneStyle,
        ...resolved.wrapperStyle,
      }}
      {...resolved.dataAttrs}
    >
      <CapabilityOverlays resolved={resolved} />
      <span className="relative z-10 inline-flex items-center gap-1">
        {tone === "error" ? <span aria-hidden="true">!</span> : null}
        {tone === "success" ? <span aria-hidden="true">✓</span> : null}
        <span>{children}</span>
      </span>
    </span>
  );
}
