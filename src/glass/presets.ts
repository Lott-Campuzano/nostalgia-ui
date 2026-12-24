/**
 * Liquid Glass — Catálogo editable de 24 acabados ópticos para Nostalgia v1.
 * Reemplaza al motor retirado Fractal: todos los acabados viven como presets editables
 * (IOR, blur, tinte, borde, radio, refracción, cromática, especular) sobre `liquid-glass.js`
 * con activación opt-in y fallback CSS puro.
 */

export type GlassPresetId =
  | "extra-claro"
  | "acanalado"
  | "lluvia-cascada"
  | "martillado"
  | "esmerilado"
  | "laminado-malla"
  | "lacado"
  | "tintado"
  | "arenado"
  | "escarchado"
  | "crackelado"
  | "burbuja"
  | "piel-de-naranja"
  | "martele-fino"
  | "estuco"
  | "enrejado"
  | "diacroico"
  | "espejo-antiguo"
  | "antirreflejante"
  | "serigrafiado"
  | "biselado"
  | "laminado-tela-papel"
  | "fundido-molde"
  | "opalino";

export interface GlassFinishSpec {
  id: GlassPresetId;
  label: string;
  pattern: string;
  /** Índice de refracción (Snell, ~1.25–1.72) */
  ior: number;
  /** Desplazamiento óptico máximo en el borde (px) */
  refractionPx: number;
  /** Ancho del bisel curvo [0.15..1.0] */
  bezel: number;
  /** Exponente de curvatura del borde [2..6] */
  curvature: number;
  /** Desenfoque base (px) */
  blurPx: number;
  /** Tinte sugerido en Hex (null = toma --pigmento-surface) */
  tintHex: string | null;
  /** Opacidad del tinte protector [0.05..0.85] */
  tintAlpha: number;
  /** Opacidad del borde/filete especular [0.1..0.95] */
  borderAlpha: number;
  /** Radio sugerido en px */
  radiusPx: number;
  /** Franja cromática de dispersión [0..0.55] */
  chroma: number;
  /** Intensidad del brillo especular direccional [0..1] */
  specular: number;
  description: string;
}

export interface EditableGlassOverrides {
  ior?: number;
  blurPx?: number;
  tintHex?: string | null;
  tintAlpha?: number;
  borderAlpha?: number;
  radiusPx?: number;
  refractionPx?: number;
  bezel?: number;
  curvature?: number;
  chroma?: number;
  specular?: number;
}

export const LIQUID_GLASS_PRESETS: readonly GlassFinishSpec[] = [
  { id: "extra-claro", label: "Extra claro", pattern: "clear", ior: 1.52, refractionPx: 22, bezel: 0.45, curvature: 4, blurPx: 4, tintHex: null, tintAlpha: 0.14, borderAlpha: 0.55, radiusPx: 20, chroma: 0.14, specular: 0.65, description: "Vidrio bajo en hierro de máxima nitidez con borde prismático limpio." },
  { id: "acanalado", label: "Acanalado", pattern: "fluted", ior: 1.54, refractionPx: 28, bezel: 0.65, curvature: 3.4, blurPx: 8, tintHex: null, tintAlpha: 0.18, borderAlpha: 0.58, radiusPx: 16, chroma: 0.22, specular: 0.7, description: "Estrías verticales paralelas que desvían la luz como lentes cilíndricos." },
  { id: "lluvia-cascada", label: "Lluvia o cascada", pattern: "rain", ior: 1.48, refractionPx: 24, bezel: 0.58, curvature: 3.5, blurPx: 10, tintHex: null, tintAlpha: 0.2, borderAlpha: 0.52, radiusPx: 18, chroma: 0.18, specular: 0.66, description: "Vetas orgánicas descendentes con distorsión líquida vertical continua." },
  { id: "martillado", label: "Martillado", pattern: "hammered", ior: 1.53, refractionPx: 26, bezel: 0.6, curvature: 3.2, blurPx: 9, tintHex: null, tintAlpha: 0.22, borderAlpha: 0.56, radiusPx: 16, chroma: 0.2, specular: 0.64, description: "Facetas cóncavas irregulares que fragmentan suavemente el fondo." },
  { id: "esmerilado", label: "Esmerilado", pattern: "frosted", ior: 1.45, refractionPx: 10, bezel: 0.35, curvature: 4, blurPx: 22, tintHex: null, tintAlpha: 0.38, borderAlpha: 0.42, radiusPx: 18, chroma: 0.08, specular: 0.28, description: "Difusión satinada al ácido de lectura calmada y contraste estable." },
  { id: "laminado-malla", label: "Laminado con malla", pattern: "wire-mesh", ior: 1.51, refractionPx: 18, bezel: 0.42, curvature: 4, blurPx: 11, tintHex: null, tintAlpha: 0.26, borderAlpha: 0.6, radiusPx: 12, chroma: 0.12, specular: 0.46, description: "Retícula metálica interna encapsulada entre dos láminas de vidrio." },
  { id: "lacado", label: "Lacado", pattern: "lacquered", ior: 1.56, refractionPx: 10, bezel: 0.3, curvature: 4.5, blurPx: 4, tintHex: null, tintAlpha: 0.72, borderAlpha: 0.68, radiusPx: 16, chroma: 0.06, specular: 0.86, description: "Acabado vitrificado con reverso pigmentado de brillo profundo." },
  { id: "tintado", label: "Tintado", pattern: "tinted", ior: 1.52, refractionPx: 20, bezel: 0.48, curvature: 4, blurPx: 12, tintHex: "#3b5bdb", tintAlpha: 0.34, borderAlpha: 0.52, radiusPx: 18, chroma: 0.16, specular: 0.56, description: "Cristal ahumado o coloreado en masa que controla deslumbramientos." },
  { id: "arenado", label: "Arenado", pattern: "sandblasted", ior: 1.44, refractionPx: 11, bezel: 0.32, curvature: 4, blurPx: 24, tintHex: null, tintAlpha: 0.42, borderAlpha: 0.36, radiusPx: 14, chroma: 0.07, specular: 0.22, description: "Micrograno mate abrasivo con dispersión uniforme y textura mineral." },
  { id: "escarchado", label: "Escarchado", pattern: "ice-frost", ior: 1.49, refractionPx: 20, bezel: 0.52, curvature: 3.6, blurPx: 18, tintHex: "#dbeafe", tintAlpha: 0.34, borderAlpha: 0.6, radiusPx: 18, chroma: 0.24, specular: 0.58, description: "Cristalización invernal con micro-aristas brillantes y destellos fríos." },
  { id: "crackelado", label: "Crackelado", pattern: "crackle", ior: 1.58, refractionPx: 30, bezel: 0.64, curvature: 3.2, blurPx: 10, tintHex: null, tintAlpha: 0.28, borderAlpha: 0.72, radiusPx: 14, chroma: 0.32, specular: 0.78, description: "Red de fracturas internas templadas con refracción prismática en aristas." },
  { id: "burbuja", label: "Burbuja", pattern: "bubble", ior: 1.5, refractionPx: 25, bezel: 0.6, curvature: 3.3, blurPx: 9, tintHex: null, tintAlpha: 0.2, borderAlpha: 0.58, radiusPx: 22, chroma: 0.21, specular: 0.68, description: "Inclusiones esféricas de aire suspendidas que actúan como micro-lentes." },
  { id: "piel-de-naranja", label: "Piel de naranja", pattern: "orange-peel", ior: 1.49, refractionPx: 19, bezel: 0.46, curvature: 3.8, blurPx: 14, tintHex: null, tintAlpha: 0.26, borderAlpha: 0.48, radiusPx: 16, chroma: 0.14, specular: 0.52, description: "Relieve nodular compacto con dispersión suave multidireccional." },
  { id: "martele-fino", label: "Martele fino", pattern: "fine-martele", ior: 1.51, refractionPx: 21, bezel: 0.48, curvature: 3.7, blurPx: 12, tintHex: null, tintAlpha: 0.24, borderAlpha: 0.52, radiusPx: 16, chroma: 0.16, specular: 0.58, description: "Golpeado artesanal de grano fino con textura sutil y reflejo controlado." },
  { id: "estuco", label: "Estuco", pattern: "stucco", ior: 1.46, refractionPx: 16, bezel: 0.4, curvature: 4, blurPx: 19, tintHex: null, tintAlpha: 0.35, borderAlpha: 0.44, radiusPx: 14, chroma: 0.1, specular: 0.34, description: "Relieve arquitectónico rugoso que tamiza el fondo con densidad táctil." },
  { id: "enrejado", label: "Enrejado", pattern: "lattice", ior: 1.53, refractionPx: 23, bezel: 0.52, curvature: 3.6, blurPx: 10, tintHex: null, tintAlpha: 0.24, borderAlpha: 0.56, radiusPx: 12, chroma: 0.19, specular: 0.6, description: "Trama cruzada en cuadrícula que refracta en dos ejes ortogonales." },
  { id: "diacroico", label: "Diacroico", pattern: "dichroic", ior: 1.66, refractionPx: 26, bezel: 0.58, curvature: 3.4, blurPx: 8, tintHex: "#a855f7", tintAlpha: 0.22, borderAlpha: 0.82, radiusPx: 22, chroma: 0.52, specular: 0.9, description: "Recubrimiento óptico multicapa con interferencia cromática iridiscente." },
  { id: "espejo-antiguo", label: "Espejo antiguo", pattern: "antique-mirror", ior: 1.6, refractionPx: 14, bezel: 0.38, curvature: 4.2, blurPx: 12, tintHex: "#b08d57", tintAlpha: 0.46, borderAlpha: 0.72, radiusPx: 14, chroma: 0.15, specular: 0.82, description: "Azogue envejecido con pátina cálida, reflejo suave y halo perimetral." },
  { id: "antirreflejante", label: "Antirreflejante", pattern: "anti-reflective", ior: 1.38, refractionPx: 12, bezel: 0.3, curvature: 4.5, blurPx: 5, tintHex: null, tintAlpha: 0.16, borderAlpha: 0.28, radiusPx: 16, chroma: 0.05, specular: 0.14, description: "Tratamiento óptico de mínima reflectancia para máxima nitidez tipográfica." },
  { id: "serigrafiado", label: "Serigrafiado", pattern: "silkscreen", ior: 1.5, refractionPx: 15, bezel: 0.38, curvature: 4, blurPx: 13, tintHex: null, tintAlpha: 0.34, borderAlpha: 0.48, radiusPx: 14, chroma: 0.11, specular: 0.46, description: "Micro-trama cerámica impresa en puntos que modula el paso de luz." },
  { id: "biselado", label: "Biselado", pattern: "beveled", ior: 1.57, refractionPx: 30, bezel: 0.72, curvature: 2.8, blurPx: 7, tintHex: null, tintAlpha: 0.18, borderAlpha: 0.85, radiusPx: 18, chroma: 0.36, specular: 0.88, description: "Borde tallado en ángulo prismático con alta dispersión especular." },
  { id: "laminado-tela-papel", label: "Laminado con tela o papel", pattern: "fabric-paper", ior: 1.47, refractionPx: 13, bezel: 0.36, curvature: 4, blurPx: 18, tintHex: "#f5efe6", tintAlpha: 0.44, borderAlpha: 0.42, radiusPx: 16, chroma: 0.09, specular: 0.32, description: "Intercapa textil o de papel washi translúcido con calidez orgánica." },
  { id: "fundido-molde", label: "Fundido en molde", pattern: "cast-mold", ior: 1.55, refractionPx: 29, bezel: 0.68, curvature: 3.0, blurPx: 11, tintHex: null, tintAlpha: 0.24, borderAlpha: 0.64, radiusPx: 20, chroma: 0.25, specular: 0.74, description: "Bloque grueso colado en horno con ondas suaves y refracción profunda." },
  { id: "opalino", label: "Opalino", pattern: "opaline", ior: 1.48, refractionPx: 14, bezel: 0.38, curvature: 4, blurPx: 26, tintHex: "#f8fafc", tintAlpha: 0.56, borderAlpha: 0.46, radiusPx: 20, chroma: 0.12, specular: 0.4, description: "Cristal lechoso translúcido que suaviza colores de fondo sin deslumbrar." },
] as const;

export const LIQUID_GLASS_MAP: ReadonlyMap<GlassPresetId, GlassFinishSpec> = new Map(
  LIQUID_GLASS_PRESETS.map((spec) => [spec.id, spec]),
);

export function getGlassFinishSpec(
  id: string | null | undefined,
  overrides?: EditableGlassOverrides,
): GlassFinishSpec {
  const base = (id ? LIQUID_GLASS_MAP.get(id as GlassPresetId) : undefined) ?? LIQUID_GLASS_PRESETS[0];
  if (!overrides) return base;
  return {
    ...base,
    ior: overrides.ior ?? base.ior,
    blurPx: overrides.blurPx ?? base.blurPx,
    tintHex: overrides.tintHex !== undefined ? overrides.tintHex : base.tintHex,
    tintAlpha: overrides.tintAlpha ?? base.tintAlpha,
    borderAlpha: overrides.borderAlpha ?? base.borderAlpha,
    radiusPx: overrides.radiusPx ?? base.radiusPx,
    refractionPx: overrides.refractionPx ?? base.refractionPx,
    bezel: overrides.bezel ?? base.bezel,
    curvature: overrides.curvature ?? base.curvature,
    chroma: overrides.chroma ?? base.chroma,
    specular: overrides.specular ?? base.specular,
  };
}
