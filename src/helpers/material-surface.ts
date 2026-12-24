/**
 * Nostalgia Helpers — `materialSurface(kind, options)`
 *
 * Superficies y texturas tileables cacheadas (ruido SVG inline + recetas PBR
 * compatibles con mapas CC0 WebP/AVIF de Poly Haven, ambientCG y TextureCan).
 * Incluye alias de búsqueda como `concrete` / `cuckret` para concreto arquitectónico
 * y degradación instantánea a color sólido en `lowPower` o `prefers-reduced-transparency`.
 */

export type MaterialSurfaceKind =
  | "none"
  | "papel"
  | "grano"
  | "estuco"
  | "concreto"
  | "marmol"
  | "yeso"
  | "ladrillo"
  | "madera"
  | "vidrio-arquitectonico";

export interface MaterialSurfaceOptions {
  /** Intensidad de grano / micro-relieve [0..1] */
  grain?: number;
  /** Tinte opcional en Hex o variable CSS */
  tint?: string;
  /** Rugosidad superficial PBR [0..1] */
  roughness?: number;
  /** Humedad superficial [0..1] (reduce rugosidad y aumenta especular) */
  moisture?: number;
  /** Ángulo de iluminación rasante/cenital en grados [-90..90] */
  lightAngle?: number;
  /** Oclusión ambiental en juntas/poros [0..1] */
  jointAo?: number;
  /** URL opcional a textura WebP/AVIF CC0 (Poly Haven, ambientCG, TextureCan) */
  textureUrl?: string;
  /** Degradación a superficie sólida sin texturas */
  lowPower?: boolean;
}

export interface MaterialCatalogEntry {
  id: Exclude<MaterialSurfaceKind, "none">;
  label: string;
  aliases: readonly string[];
  category: "editorial" | "arquitectura" | "organico" | "vidrio";
  defaultTintLight: string;
  defaultTintDark: string;
  defaultRoughness: number;
  defaultGrain: number;
  absorption: string;
  reflectanceRange: string;
  recommendedUse: string;
  cc0Reference: { source: "Poly Haven" | "ambientCG" | "TextureCan"; url: string };
}

export interface MaterialSurfaceResult {
  kind: MaterialSurfaceKind;
  active: boolean;
  effectiveRoughness: number;
  specularFactor: number;
  style: Record<string, string>;
  cssVars: Record<string, string>;
  cacheKey: string;
}

export const MATERIAL_CATALOG: readonly MaterialCatalogEntry[] = [
  {
    id: "papel",
    label: "Papel algodón",
    aliases: ["paper", "cotton", "editorial"],
    category: "editorial",
    defaultTintLight: "#f6f3eb",
    defaultTintDark: "#211f1b",
    defaultRoughness: 0.78,
    defaultGrain: 0.34,
    absorption: "Alta difusión mate",
    reflectanceRange: "LRV 76–88 (claro)",
    recommendedUse: "Lectura prolongada, tarjetas editoriales y documentos.",
    cc0Reference: { source: "ambientCG", url: "https://ambientcg.com/list?q=paper" },
  },
  {
    id: "grano",
    label: "Grano fílmico",
    aliases: ["grain", "film", "noise"],
    category: "editorial",
    defaultTintLight: "#f1f0ec",
    defaultTintDark: "#1c1c1e",
    defaultRoughness: 0.65,
    defaultGrain: 0.42,
    absorption: "Micro-dispersión isotrópica",
    reflectanceRange: "LRV 12–82",
    recommendedUse: "Capas sutiles de profundidad en fondos y portadas.",
    cc0Reference: { source: "TextureCan", url: "https://www.texturecan.com/" },
  },
  {
    id: "estuco",
    label: "Estuco mineral",
    aliases: ["stucco", "plaster-rough", "revoque"],
    category: "arquitectura",
    defaultTintLight: "#ebe4d6",
    defaultTintDark: "#2b2722",
    defaultRoughness: 0.84,
    defaultGrain: 0.62,
    absorption: "Porosidad media, sombra suave bajo luz rasante",
    reflectanceRange: "LRV 58–74",
    recommendedUse: "Muros interiores y fachadas cálidas con luz rasante.",
    cc0Reference: { source: "Poly Haven", url: "https://polyhaven.com/textures/plaster" },
  },
  {
    id: "concreto",
    label: "Concreto aparente",
    aliases: ["concrete", "cuckret", "hormigon", "beton", "brutalist"],
    category: "arquitectura",
    defaultTintLight: "#cfd2d0",
    defaultTintDark: "#2a2d2e",
    defaultRoughness: 0.76,
    defaultGrain: 0.58,
    absorption: "Alta inercia visual con juntas de cimbra y micro-poros",
    reflectanceRange: "LRV 32–54",
    recommendedUse: "Arquitectura brutalista, pavimentos continuos y zócalos estructurales.",
    cc0Reference: { source: "Poly Haven", url: "https://polyhaven.com/textures/concrete" },
  },
  {
    id: "marmol",
    label: "Mármol veteado",
    aliases: ["marble", "carrara", "piedra", "stone"],
    category: "arquitectura",
    defaultTintLight: "#f4f3ef",
    defaultTintDark: "#242529",
    defaultRoughness: 0.24,
    defaultGrain: 0.26,
    absorption: "Baja absorción superficial, reflejo especular nítido",
    reflectanceRange: "LRV 68–86",
    recommendedUse: "Cubiertas, vestíbulos y superficies de alto contraste lumínico.",
    cc0Reference: { source: "ambientCG", url: "https://ambientcg.com/list?q=marble" },
  },
  {
    id: "yeso",
    label: "Yeso pulido",
    aliases: ["plaster", "gypsum", "cal", "chalk"],
    category: "arquitectura",
    defaultTintLight: "#f7f5f0",
    defaultTintDark: "#262523",
    defaultRoughness: 0.72,
    defaultGrain: 0.28,
    absorption: "Difusión uniforme casi lambertiana",
    reflectanceRange: "LRV 78–90",
    recommendedUse: "Plafones, galerías y muros neutros para iluminación cenital.",
    cc0Reference: { source: "ambientCG", url: "https://ambientcg.com/list?q=plaster" },
  },
  {
    id: "ladrillo",
    label: "Ladrillo cerámico",
    aliases: ["brick", "tabique", "terracota", "masonry"],
    category: "arquitectura",
    defaultTintLight: "#b45d42",
    defaultTintDark: "#4a241b",
    defaultRoughness: 0.86,
    defaultGrain: 0.68,
    absorption: "Juntas profundas con fuerte AO y textura terrosa",
    reflectanceRange: "LRV 18–34",
    recommendedUse: "Muros de carga, patios y fachadas con ritmo modular.",
    cc0Reference: { source: "Poly Haven", url: "https://polyhaven.com/textures/brick" },
  },
  {
    id: "madera",
    label: "Madera cepillada",
    aliases: ["wood", "roble", "nogal", "timber"],
    category: "organico",
    defaultTintLight: "#c8a378",
    defaultTintDark: "#38291d",
    defaultRoughness: 0.56,
    defaultGrain: 0.52,
    absorption: "Reflejo anisotrópico a lo largo de la veta",
    reflectanceRange: "LRV 24–52",
    recommendedUse: "Lambrines acústicos, carpintería y mobiliario cálido.",
    cc0Reference: { source: "Poly Haven", url: "https://polyhaven.com/textures/wood" },
  },
  {
    id: "vidrio-arquitectonico",
    label: "Vidrio arquitectónico",
    aliases: ["architectural-glass", "glass", "cristal", "curtain-wall"],
    category: "vidrio",
    defaultTintLight: "#dceaf0",
    defaultTintDark: "#1c2c34",
    defaultRoughness: 0.1,
    defaultGrain: 0.14,
    absorption: "Baja absorción con reflejo Fresnel intenso en ángulo rasante",
    reflectanceRange: "Refracción n ≈ 1.52",
    recommendedUse: "Muros cortina, particiones traslúcidas y envolventes con Liquid Glass.",
    cc0Reference: { source: "TextureCan", url: "https://www.texturecan.com/details/222/" },
  },
] as const;

const CACHE = new Map<string, MaterialSurfaceResult>();

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Resuelve un término libre (incluyendo alias como `concrete` o `cuckret`) a un material canónico. */
export function resolveMaterialKind(query: string): MaterialSurfaceKind {
  const clean = query.trim().toLowerCase();
  if (!clean || clean === "none") return "none";
  const found = MATERIAL_CATALOG.find(
    (m) =>
      m.id === clean ||
      m.label.toLowerCase().includes(clean) ||
      m.aliases.some((alias) => alias === clean || alias.includes(clean)),
  );
  return found ? found.id : "concreto";
}

function svgDataUri(svg: string): string {
  return `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}")`;
}

function buildTilePattern(kind: Exclude<MaterialSurfaceKind, "none">, grain: number, jointAo: number): { image: string; size: string } {
  const gAlpha = (0.06 + grain * 0.2).toFixed(3);
  const aoAlpha = (0.1 + jointAo * 0.42).toFixed(3);

  switch (kind) {
    case "papel":
    case "grano": {
      const freq = kind === "papel" ? "0.75" : "1.15";
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="120" height="120" filter="url(#n)" opacity="${gAlpha}"/></svg>`;
      return { image: svgDataUri(svg), size: "120px 120px" };
    }
    case "estuco":
    case "yeso": {
      const freq = kind === "estuco" ? "0.09" : "0.18";
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="s"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="4" stitchTiles="stitch"/><feDiffuseLighting lighting-color="#ffffff" surfaceScale="${kind === "estuco" ? 2.4 : 1.1}"><feDistantLight azimuth="45" elevation="52"/></feDiffuseLighting></filter><rect width="160" height="160" filter="url(#s)" opacity="${(0.12 + grain * 0.28).toFixed(3)}"/></svg>`;
      return { image: svgDataUri(svg), size: "160px 160px" };
    }
    case "concreto": {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="c"><feTurbulence type="fractalNoise" baseFrequency="0.14" numOctaves="4" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="180" height="180" filter="url(#c)" opacity="${(0.12 + grain * 0.25).toFixed(3)}"/><path d="M0 89.5H180M89.5 0V180" stroke="#000" stroke-opacity="${aoAlpha}" stroke-width="1.2"/><circle cx="32" cy="44" r="3" fill="#000" fill-opacity="${aoAlpha}"/><circle cx="148" cy="44" r="3" fill="#000" fill-opacity="${aoAlpha}"/><circle cx="32" cy="136" r="3" fill="#000" fill-opacity="${aoAlpha}"/><circle cx="148" cy="136" r="3" fill="#000" fill-opacity="${aoAlpha}"/></svg>`;
      return { image: svgDataUri(svg), size: "180px 180px" };
    }
    case "marmol": {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><path d="M-10 38 C50 62, 110 18, 230 68 M-10 148 C65 112, 130 184, 230 132 M40 -10 C78 65, 140 130, 188 230" fill="none" stroke="#646a74" stroke-opacity="${(0.16 + grain * 0.3).toFixed(3)}" stroke-width="2.2"/><path d="M-10 92 C70 76, 150 112, 230 96" fill="none" stroke="#9aa0aa" stroke-opacity="${(0.12 + grain * 0.22).toFixed(3)}" stroke-width="1"/></svg>`;
      return { image: svgDataUri(svg), size: "220px 220px" };
    }
    case "ladrillo": {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="64"><rect width="128" height="64" fill="none"/><path d="M0 32H128M0 63H128M64 0V32M0 32V64M128 32V64" stroke="#1b1412" stroke-opacity="${aoAlpha}" stroke-width="3"/><rect x="3" y="3" width="58" height="26" fill="#fff" fill-opacity="${(0.05 + grain * 0.08).toFixed(3)}"/><rect x="67" y="35" width="58" height="25" fill="#000" fill-opacity="${(0.06 + grain * 0.09).toFixed(3)}"/></svg>`;
      return { image: svgDataUri(svg), size: "128px 64px" };
    }
    case "madera": {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="120"><path d="M0 14 Q90 8 180 15 M0 32 Q90 40 180 30 M0 54 Q90 48 180 56 M0 78 Q90 88 180 76 M0 102 Q90 96 180 104" fill="none" stroke="#2d1a0d" stroke-opacity="${(0.14 + grain * 0.34).toFixed(3)}" stroke-width="1.6"/><path d="M0 60H180" stroke="#180d06" stroke-opacity="${aoAlpha}" stroke-width="1.2"/></svg>`;
      return { image: svgDataUri(svg), size: "180px 120px" };
    }
    case "vidrio-arquitectonico": {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><path d="M0 139.5H140M139.5 0V140" stroke="#fff" stroke-opacity="${(0.18 + jointAo * 0.28).toFixed(3)}" stroke-width="1.2"/><path d="M-20 120 L120 -20 M40 160 L160 40" stroke="#fff" stroke-opacity="0.16" stroke-width="14"/></svg>`;
      return { image: svgDataUri(svg), size: "140px 140px" };
    }
  }
}

export function materialSurface(
  kindInput: MaterialSurfaceKind | string = "papel",
  options: MaterialSurfaceOptions = {},
): MaterialSurfaceResult {
  const kind = kindInput === "none" ? "none" : resolveMaterialKind(kindInput);
  const meta = MATERIAL_CATALOG.find((m) => m.id === kind);
  const grain = clamp(options.grain ?? meta?.defaultGrain ?? 0.35, 0, 1);
  const roughness = clamp(options.roughness ?? meta?.defaultRoughness ?? 0.6, 0, 1);
  const moisture = clamp(options.moisture ?? 0, 0, 1);
  const lightAngle = clamp(options.lightAngle ?? -32, -90, 90);
  const jointAo = clamp(options.jointAo ?? 0.45, 0, 1);
  const effectiveRoughness = Number(clamp(roughness * (1 - moisture * 0.62), 0.04, 0.98).toFixed(2));
  const specularFactor = Number(clamp((1 - effectiveRoughness) * (0.55 + moisture * 0.45), 0.05, 1).toFixed(2));

  const cacheKey = `${kind}|${grain.toFixed(2)}|${options.tint ?? ""}|${effectiveRoughness}|${Math.round(lightAngle)}|${jointAo.toFixed(2)}|${options.textureUrl ?? ""}|${options.lowPower ? 1 : 0}`;
  const hit = CACHE.get(cacheKey);
  if (hit) return hit;

  if (options.lowPower || kind === "none") {
    const fallback: MaterialSurfaceResult = {
      kind,
      active: false,
      effectiveRoughness,
      specularFactor: 0,
      style: {
        backgroundImage: "none",
        backgroundColor: options.tint ?? "var(--pigmento-surface-container, var(--nui-surface))",
      },
      cssVars: {
        "--nui-material-kind": kind,
        "--nui-material-roughness": String(effectiveRoughness),
        "--nui-material-specular": "0",
      },
      cacheKey,
    };
    CACHE.set(cacheKey, fallback);
    return fallback;
  }

  const pattern = buildTilePattern(kind, grain, jointAo);
  // Iluminación rasante (ángulo bajo) exagera el contraste de relieve; cenital (90°) distribuye parejo
  const grazingBoost = 1 - Math.abs(lightAngle) / 110;
  const sheenAngle = Math.round(135 + lightAngle * 0.7);
  const sheen = `linear-gradient(${sheenAngle}deg, rgb(255 255 255 / ${(specularFactor * (0.14 + grazingBoost * 0.24)).toFixed(3)}) 0%, transparent 48%, rgb(0 0 0 / ${(0.06 + jointAo * 0.16 * (0.4 + grazingBoost)).toFixed(3)}) 100%)`;
  const customImg = options.textureUrl ? `url("${options.textureUrl}"), ` : "";

  const result: MaterialSurfaceResult = {
    kind,
    active: true,
    effectiveRoughness,
    specularFactor,
    style: {
      backgroundImage: `${sheen}, ${customImg}${pattern.image}`,
      backgroundSize: options.textureUrl ? `100% 100%, cover, ${pattern.size}` : `100% 100%, ${pattern.size}`,
      backgroundRepeat: options.textureUrl ? "no-repeat, no-repeat, repeat" : "no-repeat, repeat",
      ...(options.tint ? { backgroundColor: options.tint } : {}),
    },
    cssVars: {
      "--nui-material-kind": kind,
      "--nui-material-grain": grain.toFixed(2),
      "--nui-material-roughness": effectiveRoughness.toFixed(2),
      "--nui-material-moisture": moisture.toFixed(2),
      "--nui-material-specular": specularFactor.toFixed(2),
      "--nui-material-ao": jointAo.toFixed(2),
    },
    cacheKey,
  };

  if (CACHE.size > 160) {
    const oldest = CACHE.keys().next().value;
    if (oldest) CACHE.delete(oldest);
  }
  CACHE.set(cacheKey, result);
  return result;
}
