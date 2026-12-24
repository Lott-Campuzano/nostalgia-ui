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

export interface MediaProps extends StatefulProps, NostalgiaCapabilityProps {
  src?: string | null;
  alt: string;
  caption?: string;
  aspectRatio?: string;
  className?: string;
}

export function Media(props: MediaProps) {
  const { caps, rest } = splitCapabilityProps(props);
  const { src, alt, caption, aspectRatio = "16 / 10", className = "", ...stateful } = rest;

  const ref = useRef<HTMLDivElement | null>(null);
  const resolved = useResolvedCapabilities(caps, ref);
  const reduced = Boolean(useReducedMotion() || resolved.effectiveReducedMotion);
  const [failed, setFailed] = useState(false);

  const state = resolveComponentState({
    ...stateful,
    error: stateful.error || failed,
    empty: stateful.empty || !src,
  });

  return (
    <figure
      data-component="media"
      data-state={state}
      className={`nui-adaptive-container ${className}`}
    >
      <motion.div
        ref={ref}
        data-slot="frame"
        data-ui-media="true"
        whileHover={reduced || state === "disabled" ? undefined : { scale: 1.01 }}
        transition={resolved.spring}
        onPointerMove={resolved.onPointerMoveVelocity}
        onPointerLeave={resolved.onPointerLeaveVelocity}
        className="nui-media nui-surface relative w-full overflow-hidden border border-[var(--nui-border)] bg-[var(--nui-surface-2)]"
        style={{
          aspectRatio,
          borderRadius: "var(--nui-radius-media)",
          ...resolved.wrapperStyle,
        }}
        {...resolved.dataAttrs}
      >
        <CapabilityOverlays resolved={resolved} />
        {src && !failed ? (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="relative z-10 h-full w-full object-cover"
          />
        ) : (
          <div
            data-slot="fallback"
            className="relative z-10 grid h-full w-full place-items-center p-4 text-xs text-[var(--nui-fg-muted)]"
          >
            {failed ? "No se pudo cargar la imagen" : stateful.emptyLabel ?? "Sin medio"}
          </div>
        )}
      </motion.div>
      {caption ? (
        <figcaption data-slot="caption" className="mt-1.5 text-xs text-[var(--nui-fg-muted)]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
