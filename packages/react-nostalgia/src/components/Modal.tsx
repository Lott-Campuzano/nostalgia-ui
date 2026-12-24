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

export interface ModalProps extends StatefulProps, NostalgiaCapabilityProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children?: ReactNode;
}

function getFocusable(root: HTMLElement): HTMLElement[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  );
}

export function Modal(props: ModalProps) {
  const { caps, rest } = splitCapabilityProps(props);
  const { open, onClose, title, subtitle, actions, children, ...stateful } = rest;

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();
  const resolved = useResolvedCapabilities(caps, dialogRef);
  const reduced = Boolean(useReducedMotion() || resolved.effectiveReducedMotion);
  const state = resolveComponentState(stateful);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    const firstFocusable = dialog ? getFocusable(dialog)[0] : null;
    firstFocusable?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && dialog) {
        const items = getFocusable(dialog);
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

  return (
    <AnimatePresence>
      {open ? (
        <div
          data-component="modal"
          data-state={state}
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
        >
          <motion.div
            data-slot="backdrop"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50"
            style={{
              backdropFilter: resolved.effectiveLowPower ? "none" : "blur(6px)",
            }}
            aria-hidden="true"
          />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={subtitle ? descId : undefined}
            initial={reduced ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.97 }}
            transition={resolved.spring}
            onPointerMove={resolved.onPointerMoveVelocity}
            onPointerLeave={resolved.onPointerLeaveVelocity}
            className="nui-surface relative z-10 w-[min(100%,32rem)] overflow-hidden p-5 text-[var(--nui-fg)] shadow-2xl"
            style={{
              backgroundColor: "rgb(var(--nui-surface-rgb) / var(--nui-opacity, 0.94))",
              borderRadius: "var(--nui-radius)",
              ...resolved.wrapperStyle,
            }}
            {...resolved.dataAttrs}
          >
            <CapabilityOverlays resolved={resolved} />
            <div className="relative z-10">
              <header
                data-slot="title"
                className="flex items-start justify-between gap-3 border-b border-[var(--nui-border)] pb-3"
              >
                <div>
                  <h2 id={titleId} className="font-display text-lg font-bold text-[var(--nui-fg)]">
                    {title}
                  </h2>
                  {subtitle ? (
                    <p id={descId} className="mt-0.5 text-xs text-[var(--nui-fg-muted)]">
                      {subtitle}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="nui-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--nui-border-strong)] px-3 text-xs"
                  aria-label="Cerrar diálogo"
                >
                  Cerrar
                </button>
              </header>
              <div data-slot="body" className="mt-4">
                {children}
              </div>
              {actions ? (
                <footer
                  data-slot="actions"
                  className="mt-5 flex justify-end gap-2 border-t border-[var(--nui-border)] pt-3"
                >
                  {actions}
                </footer>
              ) : null}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
