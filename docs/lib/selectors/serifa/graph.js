/**
 * Serifa — Grafo de compatibilidad tipográfica desde 1 fuente semilla (Nostalgia v1).
 *
 * - Recibe 1 fuente semilla y autocompleta hasta un máximo estricto de 3 familias
 *   (display, sans/UI, mono) evaluando afinidad por categoría, x-height, ancho,
 *   contraste de trazo y fallbacks seguros (cero Helvetica).
 * - Calcula ajustes métricos (`size-adjust`, `ascent-override`, `descent-override`,
 *   `line-gap-override`) para reducir CLS durante la carga de fuentes web.
 * - Expone `data-font-preset` completamente desacoplado de temas de color.
 */

import { buildKitSearchLinks,                     } from "./search-links.js";

                                                                 
                                                             
                                                                                       

                                        
                                                       
                  
                                                                                           
                        
                            
                             
                             
                                            
                     
 

                                 
             
                 
                         
                        
                             
                        
                                 
                                 
                                                           
                                
 

                                       
                   
                     
                     
                                                                    
                                           
          
                            
                         
                         
    
                       
                    
                    
                                 
                             
                                
                    
                                
 

export const MAX_SERIFA_FAMILIES = 3         ;

export const SERIFA_FONT_GRAPH                            = [
  {
    id: "fraunces",
    family: "Fraunces",
    category: "serif",
    width: "normal",
    moods: ["editorial", "expresivo"],
    fallbackStack: '"Fraunces", Georgia, "Times New Roman", serif',
    googleFontsSpec: "Fraunces:opsz,wght@9..144,500;9..144,700",
    metrics: { xHeight: 0.51, sizeAdjustPct: 102, ascentOverridePct: 92, descentOverridePct: 24, lineGapOverridePct: 0, trackingEm: -0.02 },
    affinities: ["inter", "plus-jakarta-sans", "dm-sans", "jetbrains-mono"],
  },
  {
    id: "instrument-serif",
    family: "Instrument Serif",
    category: "serif",
    width: "condensed",
    moods: ["editorial", "expresivo"],
    fallbackStack: '"Instrument Serif", Georgia, serif',
    googleFontsSpec: "Instrument+Serif:ital@0;1",
    metrics: { xHeight: 0.46, sizeAdjustPct: 106, ascentOverridePct: 95, descentOverridePct: 22, lineGapOverridePct: 0, trackingEm: -0.015 },
    affinities: ["dm-sans", "inter", "ibm-plex-mono"],
  },
  {
    id: "newsreader",
    family: "Newsreader",
    category: "serif",
    width: "normal",
    moods: ["editorial", "humanista"],
    fallbackStack: '"Newsreader", Georgia, "Times New Roman", serif',
    googleFontsSpec: "Newsreader:opsz,wght@6..72,400;6..72,600;6..72,700",
    metrics: { xHeight: 0.48, sizeAdjustPct: 101, ascentOverridePct: 91, descentOverridePct: 24, lineGapOverridePct: 0, trackingEm: -0.01 },
    affinities: ["inter", "source-sans-3", "ibm-plex-mono"],
  },
  {
    id: "playfair-display",
    family: "Playfair Display",
    category: "serif",
    width: "normal",
    moods: ["editorial", "expresivo"],
    fallbackStack: '"Playfair Display", Georgia, serif',
    googleFontsSpec: "Playfair+Display:wght@600;700",
    metrics: { xHeight: 0.49, sizeAdjustPct: 104, ascentOverridePct: 96, descentOverridePct: 23, lineGapOverridePct: 0, trackingEm: -0.015 },
    affinities: ["manrope", "source-sans-3", "fira-code"],
  },
  {
    id: "space-grotesk",
    family: "Space Grotesk",
    category: "display",
    width: "normal",
    moods: ["moderno", "tecnico"],
    fallbackStack: '"Space Grotesk", system-ui, -apple-system, sans-serif',
    googleFontsSpec: "Space+Grotesk:wght@500;600;700",
    metrics: { xHeight: 0.52, sizeAdjustPct: 100, ascentOverridePct: 94, descentOverridePct: 24, lineGapOverridePct: 0, trackingEm: -0.025 },
    affinities: ["dm-sans", "inter", "ibm-plex-mono", "space-mono"],
  },
  {
    id: "bricolage-grotesque",
    family: "Bricolage Grotesque",
    category: "display",
    width: "normal",
    moods: ["expresivo", "moderno"],
    fallbackStack: '"Bricolage Grotesque", system-ui, sans-serif',
    googleFontsSpec: "Bricolage+Grotesque:wght@500;600;700",
    metrics: { xHeight: 0.53, sizeAdjustPct: 99, ascentOverridePct: 93, descentOverridePct: 25, lineGapOverridePct: 0, trackingEm: -0.02 },
    affinities: ["plus-jakarta-sans", "dm-sans", "jetbrains-mono"],
  },
  {
    id: "syne",
    family: "Syne",
    category: "display",
    width: "wide",
    moods: ["expresivo", "moderno"],
    fallbackStack: '"Syne", system-ui, sans-serif',
    googleFontsSpec: "Syne:wght@600;700;800",
    metrics: { xHeight: 0.54, sizeAdjustPct: 96, ascentOverridePct: 90, descentOverridePct: 22, lineGapOverridePct: 0, trackingEm: -0.03 },
    affinities: ["manrope", "inter", "space-mono"],
  },
  {
    id: "archivo",
    family: "Archivo",
    category: "display",
    width: "condensed",
    moods: ["tecnico", "moderno"],
    fallbackStack: '"Archivo", system-ui, sans-serif',
    googleFontsSpec: "Archivo:wght@500;600;700",
    metrics: { xHeight: 0.52, sizeAdjustPct: 99, ascentOverridePct: 92, descentOverridePct: 24, lineGapOverridePct: 0, trackingEm: -0.015 },
    affinities: ["inter", "work-sans", "ibm-plex-mono"],
  },
  {
    id: "inter",
    family: "Inter",
    category: "sans",
    width: "normal",
    moods: ["moderno", "editorial", "tecnico"],
    fallbackStack: '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    googleFontsSpec: "Inter:wght@400;500;600;700",
    metrics: { xHeight: 0.54, sizeAdjustPct: 100, ascentOverridePct: 90, descentOverridePct: 22, lineGapOverridePct: 0, trackingEm: -0.01 },
    affinities: ["fraunces", "newsreader", "space-grotesk", "jetbrains-mono"],
  },
  {
    id: "plus-jakarta-sans",
    family: "Plus Jakarta Sans",
    category: "sans",
    width: "normal",
    moods: ["moderno", "expresivo", "humanista"],
    fallbackStack: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    googleFontsSpec: "Plus+Jakarta+Sans:wght@400;500;600;700",
    metrics: { xHeight: 0.52, sizeAdjustPct: 101, ascentOverridePct: 92, descentOverridePct: 24, lineGapOverridePct: 0, trackingEm: -0.01 },
    affinities: ["bricolage-grotesque", "fraunces", "jetbrains-mono"],
  },
  {
    id: "dm-sans",
    family: "DM Sans",
    category: "sans",
    width: "normal",
    moods: ["moderno", "humanista"],
    fallbackStack: '"DM Sans", system-ui, -apple-system, sans-serif',
    googleFontsSpec: "DM+Sans:wght@400;500;600;700",
    metrics: { xHeight: 0.51, sizeAdjustPct: 102, ascentOverridePct: 93, descentOverridePct: 23, lineGapOverridePct: 0, trackingEm: -0.008 },
    affinities: ["space-grotesk", "instrument-serif", "ibm-plex-mono"],
  },
  {
    id: "manrope",
    family: "Manrope",
    category: "sans",
    width: "normal",
    moods: ["moderno", "expresivo"],
    fallbackStack: '"Manrope", system-ui, -apple-system, sans-serif',
    googleFontsSpec: "Manrope:wght@400;500;600;700",
    metrics: { xHeight: 0.52, sizeAdjustPct: 101, ascentOverridePct: 94, descentOverridePct: 24, lineGapOverridePct: 0, trackingEm: -0.01 },
    affinities: ["playfair-display", "syne", "fira-code"],
  },
  {
    id: "source-sans-3",
    family: "Source Sans 3",
    category: "sans",
    width: "normal",
    moods: ["humanista", "editorial"],
    fallbackStack: '"Source Sans 3", system-ui, -apple-system, sans-serif',
    googleFontsSpec: "Source+Sans+3:wght@400;500;600;700",
    metrics: { xHeight: 0.49, sizeAdjustPct: 103, ascentOverridePct: 93, descentOverridePct: 24, lineGapOverridePct: 0, trackingEm: 0 },
    affinities: ["newsreader", "playfair-display", "ibm-plex-mono"],
  },
  {
    id: "work-sans",
    family: "Work Sans",
    category: "sans",
    width: "normal",
    moods: ["moderno", "tecnico"],
    fallbackStack: '"Work Sans", system-ui, -apple-system, sans-serif',
    googleFontsSpec: "Work+Sans:wght@400;500;600;700",
    metrics: { xHeight: 0.53, sizeAdjustPct: 99, ascentOverridePct: 91, descentOverridePct: 24, lineGapOverridePct: 0, trackingEm: -0.01 },
    affinities: ["archivo", "space-grotesk", "space-mono"],
  },
  {
    id: "outfit",
    family: "Outfit",
    category: "sans",
    width: "normal",
    moods: ["expresivo", "moderno"],
    fallbackStack: '"Outfit", system-ui, -apple-system, sans-serif',
    googleFontsSpec: "Outfit:wght@400;500;600;700",
    metrics: { xHeight: 0.52, sizeAdjustPct: 100, ascentOverridePct: 92, descentOverridePct: 23, lineGapOverridePct: 0, trackingEm: -0.01 },
    affinities: ["bricolage-grotesque", "fraunces", "jetbrains-mono"],
  },
  {
    id: "jetbrains-mono",
    family: "JetBrains Mono",
    category: "mono",
    width: "normal",
    moods: ["tecnico", "moderno", "editorial"],
    fallbackStack: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    googleFontsSpec: "JetBrains+Mono:wght@400;500;600",
    metrics: { xHeight: 0.55, sizeAdjustPct: 96, ascentOverridePct: 94, descentOverridePct: 24, lineGapOverridePct: 0, trackingEm: -0.01 },
    affinities: ["inter", "plus-jakarta-sans", "fraunces"],
  },
  {
    id: "ibm-plex-mono",
    family: "IBM Plex Mono",
    category: "mono",
    width: "normal",
    moods: ["tecnico", "editorial", "humanista"],
    fallbackStack: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    googleFontsSpec: "IBM+Plex+Mono:wght@400;500;600",
    metrics: { xHeight: 0.52, sizeAdjustPct: 98, ascentOverridePct: 92, descentOverridePct: 24, lineGapOverridePct: 0, trackingEm: 0 },
    affinities: ["dm-sans", "space-grotesk", "newsreader", "instrument-serif"],
  },
  {
    id: "fira-code",
    family: "Fira Code",
    category: "mono",
    width: "normal",
    moods: ["tecnico", "expresivo"],
    fallbackStack: '"Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    googleFontsSpec: "Fira+Code:wght@400;500;600",
    metrics: { xHeight: 0.53, sizeAdjustPct: 97, ascentOverridePct: 93, descentOverridePct: 24, lineGapOverridePct: 0, trackingEm: -0.01 },
    affinities: ["manrope", "playfair-display", "inter"],
  },
  {
    id: "space-mono",
    family: "Space Mono",
    category: "mono",
    width: "wide",
    moods: ["expresivo", "tecnico"],
    fallbackStack: '"Space Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    googleFontsSpec: "Space+Mono:wght@400;700",
    metrics: { xHeight: 0.5, sizeAdjustPct: 95, ascentOverridePct: 94, descentOverridePct: 24, lineGapOverridePct: 0, trackingEm: -0.015 },
    affinities: ["space-grotesk", "syne", "work-sans"],
  },
]         ;

const FONT_BY_KEY = new Map                        ();
for (const node of SERIFA_FONT_GRAPH) {
  FONT_BY_KEY.set(node.id, node);
  FONT_BY_KEY.set(node.family.toLowerCase(), node);
}

/** Valida regla estricta: entre 1 y 3 familias y prohibición de Helvetica. */
export function assertValidFontPalette(fonts                   )       {
  const unique = new Set(fonts.map((f) => f.trim().toLowerCase()).filter(Boolean));
  if (unique.size === 0 || unique.size > MAX_SERIFA_FAMILIES) {
    throw new Error(
      `Serifa exige entre 1 y ${MAX_SERIFA_FAMILIES} familias por sistema (recibidas: ${unique.size}).`,
    );
  }
  for (const font of unique) {
    if (font.includes("helvetica")) {
      throw new Error(`Tipografía prohibida detectada en Serifa: "${font}".`);
    }
  }
}

function inferCustomSeedNode(rawName        )                 {
  const clean = rawName.trim() || "Inter";
  if (clean.toLowerCase().includes("helvetica")) {
    throw new Error(`Tipografía prohibida como semilla en Serifa: "${clean}".`);
  }
  const lower = clean.toLowerCase();
  const category               = /mono|code|console|courier/.test(lower)
    ? "mono"
    : /serif|times|georgia|garamond|baskerville|merriweather|lora|fraunces/.test(lower)
      ? "serif"
      : /display|poster|syne|grotesque/.test(lower)
        ? "display"
        : "sans";

  const fallbackTail =
    category === "mono"
      ? "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
      : category === "serif"
        ? 'Georgia, "Times New Roman", serif'
        : 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

  return {
    id: lower.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "custom-seed",
    family: clean,
    category,
    width: "normal",
    moods: category === "serif" ? ["editorial"] : category === "mono" ? ["tecnico"] : ["moderno"],
    fallbackStack: `"${clean}", ${fallbackTail}`,
    googleFontsSpec: null,
    metrics: {
      xHeight: category === "serif" ? 0.49 : category === "mono" ? 0.53 : 0.52,
      sizeAdjustPct: 100,
      ascentOverridePct: 92,
      descentOverridePct: 24,
      lineGapOverridePct: 0,
      trackingEm: category === "display" ? -0.02 : -0.008,
    },
    affinities: [],
  };
}

function scoreCandidate(seed                , candidate                , preferredMood           )         {
  let score = 50;
  if (seed.affinities.includes(candidate.id) || candidate.affinities.includes(seed.id)) {
    score += 34;
  }
  const dx = Math.abs(seed.metrics.xHeight - candidate.metrics.xHeight);
  score += Math.max(0, 18 - dx * 240);
  if (seed.width === candidate.width) score += 8;
  const sharedMood = candidate.moods.some((m) => seed.moods.includes(m));
  if (sharedMood) score += 10;
  if (preferredMood && candidate.moods.includes(preferredMood)) score += 14;
  return score;
}

function pickBestNode(
  seed                ,
  allowedCategories                         ,
  excludeIds             ,
  preferredMood           ,
)                 {
  const candidates = SERIFA_FONT_GRAPH.filter(
    (n) => allowedCategories.includes(n.category) && !excludeIds.has(n.id),
  );
  let best = candidates[0] ?? SERIFA_FONT_GRAPH[0];
  let bestScore = -1;
  for (const c of candidates) {
    const s = scoreCandidate(seed, c, preferredMood);
    if (s > bestScore) {
      bestScore = s;
      best = c;
    }
  }
  return best;
}

function buildGoogleFontsHref(nodes                           )                {
  const specs = Array.from(
    new Set(nodes.map((n) => n.googleFontsSpec).filter((s)              => Boolean(s))),
  );
  if (specs.length === 0) return null;
  return `https://fonts.googleapis.com/css2?${specs.map((s) => `family=${s}`).join("&")}&display=swap`;
}

function buildMetricFallbackCss(roles   
                          
                       
                       
 )         {
  const block = (slot        , node                , localFallback        ) =>
    `@font-face {\n  font-family: "Nostalgia-${slot}-Fallback";\n  src: local("${localFallback}");\n  size-adjust: ${node.metrics.sizeAdjustPct}%;\n  ascent-override: ${node.metrics.ascentOverridePct}%;\n  descent-override: ${node.metrics.descentOverridePct}%;\n  line-gap-override: ${node.metrics.lineGapOverridePct}%;\n}`;
  return [
    block("Display", roles.display, roles.display.category === "serif" ? "Georgia" : "Arial"),
    block("Sans", roles.sans, "Arial"),
    block("Mono", roles.mono, "Courier New"),
  ].join("\n");
}

/**
 * Autocompleta un sistema tipográfico completo (máx. 3 familias: display, sans, mono)
 * partiendo de una única fuente semilla.
 */
export function resolveSerifaFromSeed(
  seedFont        ,
  options                                         = {},
)                       {
  const lookupKey = seedFont.trim().toLowerCase();
  const known = FONT_BY_KEY.get(lookupKey) ?? SERIFA_FONT_GRAPH.find((n) => n.family.toLowerCase().includes(lookupKey));
  const seed = known ?? inferCustomSeedNode(seedFont);
  const used = new Set        ([seed.id]);

  let display                ;
  let sans                ;
  let mono                ;

  if (seed.category === "serif" || seed.category === "display") {
    display = seed;
    sans = pickBestNode(seed, ["sans"], used, options.mood);
    used.add(sans.id);
    mono = pickBestNode(seed, ["mono"], used, options.mood);
  } else if (seed.category === "sans") {
    sans = seed;
    display = pickBestNode(seed, ["serif", "display"], used, options.mood);
    used.add(display.id);
    mono = pickBestNode(seed, ["mono"], used, options.mood);
  } else {
    mono = seed;
    sans = pickBestNode(seed, ["sans"], used, options.mood);
    used.add(sans.id);
    display = pickBestNode(seed, ["display", "serif"], used, options.mood);
  }

  const fonts                                    = [display.family, sans.family, mono.family];
  assertValidFontPalette(fonts);

  const avgScore = Math.round(
    (scoreCandidate(display, sans, options.mood) + scoreCandidate(sans, mono, options.mood)) / 2,
  );
  const compatibilityScore = Math.max(68, Math.min(99, avgScore));
  const presetId = options.presetId ?? `seed-${seed.id}`;

  return {
    presetId,
    seedFamily: seed.family,
    seedKnown: Boolean(known),
    fonts,
    roles: { display, sans, mono },
    displayStack: display.fallbackStack,
    sansStack: sans.fallbackStack,
    monoStack: mono.fallbackStack,
    googleFontsHref: buildGoogleFontsHref([display, sans, mono]),
    compatibilityScore,
    metricCompensationCss: buildMetricFallbackCss({ display, sans, mono }),
    rationale: `Semilla "${seed.family}" (${seed.category}, x-height ${seed.metrics.xHeight.toFixed(2)}) emparejada con "${sans.family}" para interfaz y "${mono.family}" para datos tabulares.`,
    searchLinks: buildKitSearchLinks(fonts),
  };
}
