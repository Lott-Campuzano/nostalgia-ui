"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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

export interface DrawerProps extends StatefulProps, NostalgiaCapabilityProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  side?: "left" | "right";
  footer?: ReactNode;
  children?: ReactNode;
}

function getFocusable(root: HTMLElement): HTMLElement[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  );
}

export function Drawer(props: DrawerProps) {
  const { caps, rest } = splitCapabilityProps(props);
  const { open, onClose, title, subtitle, side = "right", footer, children, ...stateful } = rest;

  const panelRef = useRef<HTMLElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const resolved = useResolvedCapabilities(caps, panelRef);
  const reduced = Boolean(useReducedMotion() || resolved.effectiveReducedMotion);
  const state = resolveComponentState(stateful);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const firstFocusable = panel ? getFocusable(panel)[0] : null;
    firstFocusable?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && panel) {
        const items = getFocusable(panel);
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  const offscreenX = side === "right" ? "100%" : "-100%";

  return (
    <AnimatePresence>
      {open ? (
        <div data-component="drawer" data-state={state} className="fixed inset-0 z-[80]">
          <motion.div
            data-slot="backdrop"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45"
            style={{
              backdropFilter: resolved.effectiveLowPower ? "none" : "blur(4px)",
            }}
            aria-hidden="true"
          />
          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={reduced ? false : { x: offscreenX }}
            animate={{ x: 0 }}
            exit={reduced ? undefined : { x: offscreenX }}
            transition={resolved.spring}
            onPointerMove={resolved.onPointerMoveVelocity}
            onPointerLeave={resolved.onPointerLeaveVelocity}
            className={`nui-surface fixed top-0 bottom-0 z-10 flex w-[min(100vw,28rem)] flex-col overflow-hidden text-[var(--nui-fg)] shadow-2xl ${
              side === "right" ? "right-0 border-l" : "left-0 border-r"
            }`}
            style={{
              backgroundColor: "rgb(var(--nui-surface-rgb) / var(--nui-opacity, 0.94))",
              backdropFilter: resolved.effectiveLowPower ? "none" : "blur(var(--nui-blur, 12px)) saturate(var(--nui-sat, 1.18))",
              WebkitBackdropFilter: resolved.effectiveLowPower ? "none" : "blur(var(--nui-blur, 12px)) saturate(var(--nui-sat, 1.18))",
              borderRadius: 0,
              ...resolved.wrapperStyle,
            }}
            {...resolved.dataAttrs}
          >
            <CapabilityOverlays resolved={resolved} />
            <header
              data-slot="header"
              className="relative z-10 flex items-center justify-between border-b border-[var(--nui-border)] px-5 py-4"
            >
              <div>
                <h2 id={titleId} className="font-display text-lg font-bold text-[var(--nui-fg)]">
                  {title}
                </h2>
                {subtitle ? <p className="text-xs text-[var(--nui-fg-muted)]">{subtitle}</p> : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="nui-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--nui-border-strong)] px-3 text-xs font-medium"
                aria-label="Cerrar panel"
              >
                Cerrar
              </button>
            </header>
            <div data-slot="content" className="relative z-10 flex-1 overflow-y-auto px-5 py-4">
              {children}
            </div>
            {footer ? (
              <footer
                data-slot="footer"
                className="relative z-10 border-t border-[var(--nui-border)] px-5 py-3"
              >
                {footer}
              </footer>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
