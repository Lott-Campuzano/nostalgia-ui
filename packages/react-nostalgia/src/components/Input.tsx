"use client";

import { useRef, type InputHTMLAttributes } from "react";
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

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "disabled">,
    StatefulProps,
    NostalgiaCapabilityProps {
  id: string;
  label: string;
  hint?: string;
}

export function Input(props: InputProps) {
  const { caps, rest } = splitCapabilityProps(props);
  const {
    id,
    label,
    hint,
    className = "",
    state: explicitState,
    loading,
    error,
    disabled,
    empty,
    emptyLabel: _emptyLabel,
    ...inputRest
  } = rest;

  const ref = useRef<HTMLDivElement | null>(null);
  const resolved = useResolvedCapabilities(caps, ref);
  const state = resolveComponentState({ state: explicitState, loading, error, disabled, empty });
  const errorText = typeof error === "string" ? error : undefined;

  return (
    <div
      ref={ref}
      data-component="input"
      data-state={state}
      onPointerMove={resolved.onPointerMoveVelocity}
      onPointerLeave={resolved.onPointerLeaveVelocity}
      className={`nui-adaptive-container relative space-y-1.5 ${className}`}
      style={resolved.wrapperStyle}
      {...resolved.dataAttrs}
    >
      <label htmlFor={id} className="block text-xs font-semibold text-[var(--nui-fg-muted)]">
        {label}
      </label>
      <div className="relative overflow-hidden" style={{ borderRadius: "var(--nui-radius-btn)" }}>
        <CapabilityOverlays resolved={resolved} />
        <input
          id={id}
          disabled={state === "disabled" || state === "loading"}
          aria-invalid={state === "error" || undefined}
          aria-busy={state === "loading" || undefined}
          aria-describedby={errorText ? `${id}-err` : hint ? `${id}-hint` : undefined}
          className="nui-input relative z-10 min-h-[44px] w-full border border-[var(--nui-border-strong)] px-3 py-2 text-sm text-[var(--nui-fg)]"
          style={{
            borderRadius: "var(--nui-radius-btn)",
            backgroundColor: "rgb(var(--nui-surface-rgb) / var(--nui-opacity, 0.94))",
          }}
          {...inputRest}
        />
      </div>
      {errorText ? (
        <p id={`${id}-err`} role="alert" className="text-xs font-medium text-[var(--nui-error)]">
          ⚠ {errorText}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-[var(--nui-fg-muted)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
