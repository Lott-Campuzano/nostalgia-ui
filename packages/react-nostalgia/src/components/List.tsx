"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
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

export interface ListItemData {
  id: string;
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  active?: boolean;
  onSelect?: () => void;
}

export interface ListProps extends StatefulProps, NostalgiaCapabilityProps {
  heading?: string;
  ariaLabel?: string;
  items: ListItemData[];
  className?: string;
}

export function List(props: ListProps) {
  const { caps, rest } = splitCapabilityProps(props);
  const { heading, ariaLabel, items, className = "", ...stateful } = rest;

  const ref = useRef<HTMLElement | null>(null);
  const resolved = useResolvedCapabilities(caps, ref);
  const reduced = Boolean(useReducedMotion() || resolved.effectiveReducedMotion);
  const state = resolveComponentState({
    ...stateful,
    empty: stateful.empty || items.length === 0,
  });

  const onListKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not([disabled])"));
    const idx = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (idx < 0 || buttons.length === 0) return;
    e.preventDefault();
    const next = e.key === "ArrowDown" ? (idx + 1) % buttons.length : (idx - 1 + buttons.length) % buttons.length;
    buttons[next]?.focus();
  };

  return (
    <section
      ref={ref}
      data-component="list"
      data-state={state}
      aria-label={heading ?? ariaLabel ?? "Lista"}
      aria-busy={state === "loading" || undefined}
      onPointerMove={resolved.onPointerMoveVelocity}
      onPointerLeave={resolved.onPointerLeaveVelocity}
      className={`nui-adaptive-container nui-surface relative overflow-hidden border border-[var(--nui-border)] ${className}`}
      style={{
        borderRadius: "var(--nui-radius)",
        backgroundColor: "rgb(var(--nui-surface-rgb) / var(--nui-opacity, 0.94))",
        ...resolved.wrapperStyle,
      }}
      {...resolved.dataAttrs}
    >
      <CapabilityOverlays resolved={resolved} />
      <div className="relative z-10">
        {heading ? (
          <header data-slot="header" className="border-b border-[var(--nui-border)] px-4 py-3">
            <h3 className="font-display text-base font-bold text-[var(--nui-fg)]">{heading}</h3>
          </header>
        ) : null}

        {state === "loading" ? (
          <p role="status" className="px-4 py-6 text-sm text-[var(--nui-fg-muted)]">
            Cargando elementos…
          </p>
        ) : state === "empty" ? (
          <p data-slot="empty-slot" className="px-4 py-6 text-center text-sm text-[var(--nui-fg-muted)]">
            {stateful.emptyLabel ?? "No hay elementos para mostrar."}
          </p>
        ) : (
          <ul onKeyDown={onListKeyDown} className="divide-y divide-[var(--nui-border)]">
            {items.map((item) => (
              <li key={item.id}>
                <motion.button
                  type="button"
                  disabled={state === "disabled"}
                  aria-current={item.active ? "true" : undefined}
                  whileHover={reduced || state === "disabled" ? undefined : { x: 2 }}
                  transition={resolved.spring}
                  onClick={item.onSelect}
                  className="flex min-h-[44px] w-full items-center gap-3 px-4 py-2.5 text-left"
                  style={{
                    backgroundColor: item.active ? "var(--nui-accent-container)" : "transparent",
                  }}
                >
                  {item.leading ? <span data-slot="leading-media">{item.leading}</span> : null}
                  <span className="min-w-0 flex-1">
                    <span
                      className="block truncate text-sm font-medium"
                      style={{
                        color: item.active ? "var(--nui-on-accent-container)" : "var(--nui-fg)",
                      }}
                    >
                      {item.title}
                    </span>
                    {item.subtitle ? (
                      <span className="block truncate text-xs text-[var(--nui-fg-muted)]">
                        {item.subtitle}
                      </span>
                    ) : null}
                  </span>
                  {item.trailing ? <span data-slot="trailing-meta">{item.trailing}</span> : null}
                </motion.button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
