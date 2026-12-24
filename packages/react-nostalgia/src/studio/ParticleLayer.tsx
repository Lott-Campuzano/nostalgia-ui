"use client";

/**
 * <ParticleLayer /> — Capa pausable de partículas (`particleSheet`):
 * flipbook/parallax CSS por defecto o Canvas 2D ligero cuando haya interacción/inercia.
 */
import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import {
  mountParticleCanvas,
  particleSheet,
  type ParticleKind,
  type ParticleSheetOptions,
} from "../../../../src/helpers/index.ts";

export interface ParticleLayerProps extends ParticleSheetOptions {
  kind: ParticleKind;
  className?: string;
}

export function ParticleLayer({
  kind,
  density = 0.5,
  speed = 1,
  paused = false,
  interactive = false,
  lowPower = false,
  tintHex,
  className = "",
}: ParticleLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const descriptor = useMemo(
    () => particleSheet(kind, { density, speed, paused, interactive, lowPower, tintHex }),
    [kind, density, speed, paused, interactive, lowPower, tintHex],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!interactive || !canvas || kind === "none" || lowPower) return;
    const handle = mountParticleCanvas(canvas, kind, { density, speed, paused, lowPower, tintHex });
    return () => handle.destroy();
  }, [interactive, kind, density, speed, paused, lowPower, tintHex]);

  if (!descriptor.active) return null;

  if (interactive) {
    return (
      <canvas
        ref={canvasRef}
        width={640}
        height={360}
        aria-hidden="true"
        data-component="particle-layer"
        data-particle-kind={kind}
        className={`nui-overlay-layer h-full w-full ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      data-component="particle-layer"
      data-particle-kind={kind}
      className={`nui-overlay-layer ${className}`}
      style={descriptor.layerStyle as CSSProperties}
    />
  );
}
