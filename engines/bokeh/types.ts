/**
 * Bokeh — Capa de enfoque y desenfoque de lente (Nostalgia v1).
 * Exclusivamente óptico (profundidad de campo, apertura f-stop, tilt-shift,
 * separación de fondo, foco por cursor y discos de apertura).
 * El motion blur acoplado a velocidad vive en `nostalgia/motion`.
 */

export type BokehModeId =
  | "profundidad"
  | "de-lente"
  | "miniatura"
  | "fondo"
  | "selectivo"
  | "radial";

export interface BokehOpticalParams {
  /** Intensidad base de desenfoque en píxeles [0..40] */
  radiusPx: number;
  /** Apertura f-stop equivalente [1.2 .. 16.0] (f/1.2 = máxima profundidad de campo superficial) */
  aperture: number;
  /** Plano focal normalizado [0..1] (0 = primer plano, 1 = infinito) */
  focalPlane: number;
  /** Coordenadas del punto focal [0..1] para selectivo / cursor / radial */
  focalX: number;
  focalY: number;
  /** Ancho de banda nítida [0.1..0.9] para miniatura (tilt-shift) y profundidad */
  focalBand: number;
  /** Curva de caída óptica fuera de foco [0.4..2.5] */
  falloff: number;
  /** Hojas del diafragma [5..9] para forma de discos de apertura */
  bladeCount: number;
  /** Ganancia especular de discos bokeh en altas luces [0..1] */
  highlightGain: number;
  /** Seguimiento opcional del punto focal con el cursor (respetando reduced-motion) */
  cursorFollow: boolean;
}

export interface BokehModeSpec {
  id: BokehModeId;
  label: string;
  description: string;
  defaults: BokehOpticalParams;
  lowPowerRadiusCap: number;
}

export interface BokehConfig extends BokehOpticalParams {
  enabled: boolean;
  mode: BokehModeId;
  lowPower: boolean;
}

export interface BokehController {
  update: (patch: Partial<BokehConfig>) => void;
  setFocalPoint: (x: number, y: number) => void;
  getState: () => BokehConfig & {
    reducedMotion: boolean;
    reducedTransparency: boolean;
    effectiveRadiusPx: number;
  };
  destroy: () => void;
}
