"use client";

import { useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";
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

export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "children" | "onPointerMove" | "onPointerLeave">,
    StatefulProps,
    NostalgiaCapabilityProps {
  variant?: "default" | "accent" | "tonal" | "ghost";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
  onPointerMove?: ButtonHTMLAttributes<HTMLButtonElement>["onPointerMove"];
  onPointerLeave?: ButtonHTMLAttributes<HTMLButtonElement>["onPointerLeave"];
}

export function Button(props: ButtonProps) {
  const { caps, rest } = splitCapabilityProps(props);
  const {
    variant = "default",
    size = "md",
    className = "",
    children,
    state: explicitState,
    loading,
    error,
    disabled,
    empty,
    emptyLabel: _emptyLabel,
    onPointerMove,
    onPointerLeave,
    style,
    ...buttonRest
  } = rest;

  const ref = useRef<HTMLButtonElement | null>(null);
  const resolved = useResolvedCapabilities(caps, ref);
  const reduced = Boolean(useReducedMotion() || resolved.effectiveReducedMotion);
  const state = resolveComponentState({ state: explicitState, loading, error, disabled, empty });
  const isDisabled = state === "disabled" || state === "loading";

  // Objetivo táctil garantizado >= 44px en todos los tamaños (incluyendo sm)
  const sizeClass =
    size === "sm"
      ? "min-h-[44px] min-w-[44px] px-3 text-xs"
      : size === "lg"
        ? "min-h-12 min-w-[44px] px-5 text-sm"
        : "min-h-[44px] min-w-[44px] px-4 text-sm";

  const variantStyle =
    variant === "accent"
      ? {
          backgroundColor: "var(--nui-accent)",
          color: "var(--nui-on-accent)",
          borderColor: "transparent",
        }
      : variant === "tonal"
        ? {
            backgroundColor: "var(--nui-accent-container)",
            color: "var(--nui-on-accent-container)",
            borderColor: "var(--nui-border)",
          }
        : variant === "ghost"
          ? {
              backgroundColor: "transparent",
              color: "var(--nui-fg)",
              borderColor: "transparent",
            }
          : {
              backgroundColor: "rgb(var(--nui-surface-rgb) / var(--nui-opacity, 0.94))",
              color: "var(--nui-fg)",
              borderColor: "var(--nui-border-strong)",
            };

  return (
    <motion.button
      ref={ref}
      type="button"
      data-component="button"
      data-variant={variant}
      data-state={state}
      aria-busy={state === "loading" || undefined}
      disabled={isDisabled}
      whileHover={isDisabled || reduced ? undefined : { y: -1 }}
      whileTap={isDisabled || reduced ? undefined : { scale: 0.97 }}
      transition={resolved.spring}
      onPointerMove={(e) => {
        resolved.onPointerMoveVelocity?.(e);
        onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        resolved.onPointerLeaveVelocity?.();
        onPointerLeave?.(e);
      }}
      className={`nui-btn relative inline-flex items-center justify-center gap-2 overflow-hidden border font-medium ${sizeClass} ${className}`}
      style={{
        borderRadius: "var(--nui-radius-btn)",
        ...variantStyle,
        ...resolved.wrapperStyle,
        ...style,
      }}
      {...resolved.dataAttrs}
      {...buttonRest}
    >
      <CapabilityOverlays resolved={resolved} />
      <span className="relative z-10 inline-flex items-center gap-2">
        {state === "loading" ? <span aria-hidden="true">◌</span> : null}
        <span>{children}</span>
      </span>
    </motion.button>
  );
}
