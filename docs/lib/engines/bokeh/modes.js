/**
 * Bokeh — Catálogo de modos ópticos de lente (sin motion blur; eso pertenece a `motion`).
 */

                                                             

export const BOKEH_MODES                           = [
  {
    id: "profundidad",
    label: "Profundidad de campo",
    description: "Simula plano focal continuo regulado por apertura f-stop y caída óptica suave.",
    defaults: {
      radiusPx: 18,
      aperture: 1.8,
      focalPlane: 0.45,
      focalX: 0.5,
      focalY: 0.5,
      focalBand: 0.42,
      falloff: 1.25,
      bladeCount: 8,
      highlightGain: 0.42,
      cursorFollow: false,
    },
    lowPowerRadiusCap: 6,
  },
  {
    id: "de-lente",
    label: "Discos de apertura",
    description: "Discos de confusión poligonales modelados por f-stop, hojas de diafragma y altas luces.",
    defaults: {
      radiusPx: 22,
      aperture: 1.2,
      focalPlane: 0.4,
      focalX: 0.5,
      focalY: 0.5,
      focalBand: 0.38,
      falloff: 1.4,
      bladeCount: 7,
      highlightGain: 0.68,
      cursorFollow: false,
    },
    lowPowerRadiusCap: 8,
  },
  {
    id: "miniatura",
    label: "Tilt-shift",
    description: "Plano focal inclinado con franja nítida ajustable y caída superior/inferior.",
    defaults: {
      radiusPx: 14,
      aperture: 2.0,
      focalPlane: 0.5,
      focalX: 0.5,
      focalY: 0.5,
      focalBand: 0.34,
      falloff: 1.35,
      bladeCount: 7,
      highlightGain: 0.3,
      cursorFollow: false,
    },
    lowPowerRadiusCap: 6,
  },
  {
    id: "fondo",
    label: "Separación de fondo",
    description: "Desenfoca la capa posterior conservando texto y controles principales nítidos.",
    defaults: {
      radiusPx: 20,
      aperture: 1.4,
      focalPlane: 0.35,
      focalX: 0.5,
      focalY: 0.5,
      focalBand: 0.6,
      falloff: 1.15,
      bladeCount: 9,
      highlightGain: 0.4,
      cursorFollow: false,
    },
    lowPowerRadiusCap: 8,
  },
  {
    id: "selectivo",
    label: "Foco por cursor",
    description: "Máscara focal interactiva que enfoca el punto activo del puntero o teclado.",
    defaults: {
      radiusPx: 18,
      aperture: 1.6,
      focalPlane: 0.5,
      focalX: 0.5,
      focalY: 0.45,
      focalBand: 0.4,
      falloff: 1.3,
      bladeCount: 8,
      highlightGain: 0.44,
      cursorFollow: true,
    },
    lowPowerRadiusCap: 7,
  },
  {
    id: "radial",
    label: "Caída radial",
    description: "Desenfoque óptico progresivo desde el centro focal hacia las esquinas del encuadre.",
    defaults: {
      radiusPx: 16,
      aperture: 2.2,
      focalPlane: 0.5,
      focalX: 0.5,
      focalY: 0.5,
      focalBand: 0.46,
      falloff: 1.2,
      bladeCount: 8,
      highlightGain: 0.32,
      cursorFollow: false,
    },
    lowPowerRadiusCap: 6,
  },
]         ;

export const BOKEH_MODE_MAP                                          = new Map(
  BOKEH_MODES.map((m) => [m.id, m]),
);

export function getBokehModeSpec(id                           )                {
  if (!id) return BOKEH_MODES[3]; // "fondo" por defecto
  return BOKEH_MODE_MAP.get(id               ) ?? BOKEH_MODES[3];
}
