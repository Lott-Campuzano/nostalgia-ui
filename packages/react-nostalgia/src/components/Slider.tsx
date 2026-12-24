"use client";

import { useRef } from "react";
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

export interface SliderProps extends StatefulProps, NostalgiaCapabilityProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
  className?: string;
}

export function Slider(props: SliderProps) {
  const { caps, rest } = splitCapabilityProps(props);
  const {
    id,
    label,
    value,
    min,
    max,
    step = 1,
    suffix = "",
    onChange,
    className = "",
    ...stateful
  } = rest;

  const ref = useRef<HTMLDivElement | null>(null);
  const resolved = useResolvedCapabilities(caps, ref);
  const state = resolveComponentState(stateful);
  const valueText = `${value}${suffix}`;

  return (
    <div
      ref={ref}
      data-component="slider"
      data-state={state}
      onPointerMove={resolved.onPointerMoveVelocity}
      onPointerLeave={resolved.onPointerLeaveVelocity}
      className={`nui-adaptive-container nui-surface relative space-y-2 overflow-hidden p-3 ${className}`}
      style={{
        borderRadius: "var(--nui-radius)",
        ...resolved.wrapperStyle,
      }}
      {...resolved.dataAttrs}
    >
      <CapabilityOverlays resolved={resolved} />
      <div className="relative z-10 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={id}
            className="text-xs font-semibold uppercase tracking-wider text-[var(--nui-fg-muted)]"
          >
            {label}
          </label>
          <span
            data-slot="value-readout"
            className="font-mono text-xs tabular-nums text-[var(--nui-fg)]"
          >
            {valueText}
          </span>
        </div>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-valuetext={valueText}
          aria-invalid={state === "error" || undefined}
          disabled={state === "disabled" || state === "loading"}
          onChange={(e) => onChange(Number(e.target.value))}
          className="min-h-[44px] w-full accent-[var(--nui-accent)]"
        />
        {typeof stateful.error === "string" && stateful.error ? (
          <p role="alert" className="text-xs font-medium text-[var(--nui-error)]">
            ⚠ {stateful.error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
