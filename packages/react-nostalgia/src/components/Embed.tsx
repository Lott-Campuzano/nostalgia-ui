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

export interface EmbedProps extends StatefulProps, NostalgiaCapabilityProps {
  src?: string | null;
  title: string;
  aspectRatio?: string;
  /** Permisos de sandbox (nunca combina allow-scripts + allow-same-origin por defecto). */
  sandbox?: string;
  className?: string;
}

function isSafeEmbedUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  try {
    const u = new URL(raw, "https://localhost");
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export function Embed(props: EmbedProps) {
  const { caps, rest } = splitCapabilityProps(props);
  const {
    src,
    title,
    aspectRatio = "16 / 9",
    sandbox = "allow-scripts allow-popups",
    className = "",
    ...stateful
  } = rest;

  const ref = useRef<HTMLDivElement | null>(null);
  const resolved = useResolvedCapabilities(caps, ref);
  const safe = isSafeEmbedUrl(src);
  const state = resolveComponentState({
    ...stateful,
    error: stateful.error || (Boolean(src) && !safe),
    empty: stateful.empty || !src,
  });

  return (
    <div
      ref={ref}
      data-component="embed"
      data-state={state}
      data-ui-media="true"
      aria-busy={state === "loading" || undefined}
      onPointerMove={resolved.onPointerMoveVelocity}
      onPointerLeave={resolved.onPointerLeaveVelocity}
      className={`nui-adaptive-container nui-media nui-surface relative overflow-hidden border border-[var(--nui-border)] bg-[var(--nui-surface-2)] ${className}`}
      style={{
        aspectRatio,
        borderRadius: "var(--nui-radius-media)",
        backgroundColor: "rgb(var(--nui-surface-rgb) / var(--nui-opacity, 0.94))",
        ...resolved.wrapperStyle,
      }}
      {...resolved.dataAttrs}
    >
      <CapabilityOverlays resolved={resolved} />
      {safe && src ? (
        <iframe
          src={src}
          title={title}
          loading="lazy"
          sandbox={sandbox}
          referrerPolicy="no-referrer"
          className="relative z-10 h-full w-full border-0"
        />
      ) : (
        <div
          role={state === "error" ? "alert" : "status"}
          className="relative z-10 grid h-full w-full place-items-center p-4 text-xs text-[var(--nui-fg-muted)]"
        >
          {state === "error"
            ? "URL de embed rechazada por política de seguridad."
            : stateful.emptyLabel ?? "Sin contenido embebido."}
        </div>
      )}
    </div>
  );
}
