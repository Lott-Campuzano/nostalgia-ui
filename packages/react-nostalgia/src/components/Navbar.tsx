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

export interface NavbarLink {
  href: string;
  label: string;
  active?: boolean;
}

export interface NavbarProps extends StatefulProps, NostalgiaCapabilityProps {
  brand: ReactNode;
  links: NavbarLink[];
  actions?: ReactNode;
  ariaLabel?: string;
  className?: string;
}

export function Navbar(props: NavbarProps) {
  const { caps, rest } = splitCapabilityProps(props);
  const {
    brand,
    links,
    actions,
    ariaLabel = "Navegación principal",
    className = "",
    state: explicitState,
    loading,
    error,
    disabled,
    empty,
    emptyLabel: _emptyLabel,
  } = rest;

  const ref = useRef<HTMLElement | null>(null);
  const resolved = useResolvedCapabilities(caps, ref);
  const reduced = Boolean(useReducedMotion() || resolved.effectiveReducedMotion);
  const state = resolveComponentState({ state: explicitState, loading, error, disabled, empty });

  return (
    <header
      ref={ref}
      data-component="navbar"
      data-state={state}
      aria-busy={state === "loading" || undefined}
      onPointerMove={resolved.onPointerMoveVelocity}
      onPointerLeave={resolved.onPointerLeaveVelocity}
      className={`nui-adaptive-container nui-surface sticky top-0 z-50 border-b ${className}`}
      style={{
        backgroundColor: "rgb(var(--nui-surface-rgb) / var(--nui-opacity, 0.94))",
        backdropFilter: resolved.effectiveLowPower ? "none" : "blur(var(--nui-blur, 10px)) saturate(var(--nui-sat, 1.18))",
        WebkitBackdropFilter: resolved.effectiveLowPower ? "none" : "blur(var(--nui-blur, 10px)) saturate(var(--nui-sat, 1.18))",
        borderRadius: 0,
        ...resolved.wrapperStyle,
      }}
      {...resolved.dataAttrs}
    >
      <CapabilityOverlays resolved={resolved} />
      <div
        data-slot="inner"
        className="relative z-10 mx-auto flex min-h-14 w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-1.5"
      >
        <div
          data-slot="brand"
          className="inline-flex min-h-[44px] items-center gap-2 font-display text-lg font-bold text-[var(--nui-fg)]"
        >
          {brand}
        </div>
        <nav
          data-slot="links"
          aria-label={ariaLabel}
          className="flex items-center gap-1 overflow-x-auto"
        >
          {links.map((item) => (
            <motion.a
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              whileHover={reduced ? undefined : { y: -1 }}
              transition={resolved.spring}
              className="nui-btn inline-flex min-h-[44px] items-center whitespace-nowrap px-3 text-sm font-medium"
              style={{
                color: item.active ? "var(--nui-accent)" : "var(--nui-fg-muted)",
                backgroundColor: item.active ? "var(--nui-accent-container)" : "transparent",
              }}
            >
              {item.label}
            </motion.a>
          ))}
        </nav>
        {actions ? (
          <div data-slot="actions" className="flex items-center gap-2">
            {actions}
          </div>
        ) : null}
      </div>
    </header>
  );
}
