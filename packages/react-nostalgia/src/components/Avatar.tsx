"use client";

import { useRef, useState } from "react";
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

export interface AvatarProps extends StatefulProps, NostalgiaCapabilityProps {
  src?: string | null;
  name: string;
  sizePx?: number;
  online?: boolean;
  className?: string;
}

export function Avatar(props: AvatarProps) {
  const { caps, rest } = splitCapabilityProps(props);
  const { src, name, sizePx = 48, online = false, className = "", ...stateful } = rest;

  const ref = useRef<HTMLSpanElement | null>(null);
  const resolved = useResolvedCapabilities(caps, ref);
  const reduced = Boolean(useReducedMotion() || resolved.effectiveReducedMotion);
  const [failed, setFailed] = useState(false);
  const state = resolveComponentState(stateful);
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <motion.span
      ref={ref}
      data-component="avatar"
      data-state={state}
      role="img"
      aria-label={online ? `${name} (en línea)` : name}
      whileHover={reduced ? undefined : { scale: 1.04 }}
      transition={resolved.spring}
      onPointerMove={resolved.onPointerMoveVelocity}
      onPointerLeave={resolved.onPointerLeaveVelocity}
      className={`relative inline-flex shrink-0 ${className}`}
      style={{ width: sizePx, height: sizePx, ...resolved.wrapperStyle }}
      {...resolved.dataAttrs}
    >
      <span
        data-slot="image"
        data-ui-media="true"
        className="nui-media relative grid h-full w-full place-items-center overflow-hidden border border-[var(--nui-border)] bg-[var(--nui-surface-2)] font-mono text-xs font-semibold text-[var(--nui-fg)]"
        style={{ borderRadius: "var(--nui-radius-media)" }}
      >
        <CapabilityOverlays resolved={resolved} />
        {src && !failed ? (
          <img
            src={src}
            alt={name}
            loading="lazy"
            onError={() => setFailed(true)}
            className="relative z-10 h-full w-full object-cover"
          />
        ) : (
          <span data-slot="initials" className="relative z-10">
            {initials || "?"}
          </span>
        )}
      </span>
      {online ? (
        <span
          data-slot="presence-dot"
          aria-hidden="true"
          className="absolute -bottom-0.5 -right-0.5 z-20 h-3 w-3 rounded-full border-2 border-[var(--nui-surface)] bg-[var(--nui-accent)]"
        />
      ) : null}
    </motion.span>
  );
}
