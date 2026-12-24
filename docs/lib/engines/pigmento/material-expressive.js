/**
 * Pigmento × Material You Expressive (Nostalgia v1)
 *
 * Absorbe los principios semánticos y expresivos de Material Design 3 / Material You Expressive
 * directamente en OKLCH para derivar modos Claro y Oscuro reactivos a uno o varios colores
 * acentuados (`--pigmento-accent` / semillas múltiples):
 * - Escalera tonal completa de superficies M3 (`surface`, `surfaceDim`, `surfaceBright`,
 *   `surfaceContainerLowest..Highest`, `onSurface`, `onSurfaceVariant`, `outline`, `outlineVariant`)
 * - Roles semánticos completos (`primary`, `secondary`, `tertiary`, `error`, `*Container`, `on*`, `inverse*`)
 * - 5 acentos complementarios armonizados + escala perceptual de 12 pasos (claro y oscuro)
 * - Validación dual matemática WCAG 2.1 AA y APCA (|Lc|) con recorte binario a gamut sRGB
 *   y nivel reforzado para `prefers-contrast: more`.
 */

import {
  buildDualScales,
  clamp,
  formatOklchCss,
  hexToOklch,
  hexToRgbTuple,
  normalizeHex,
  oklchToHex,
  rgbTupleToString,
                           
                  
                           
} from "./scales.js";
import {
  ensureDualContrast,
  evaluateDualContrast,
  evaluateSurfaceSafety,
  pickOnAccentColor,
                          
                           
} from "./contrast-wcag-apca.js";

                                                                                                 
                                                          
                                         

                                        
                                                                
                                      
                                                        
                              
                                                                                     
                          
                                                                                         
                   
 

                                      
                  
                           
                  
                     
                        
                                 
                              
                           
                               
                                  
                    
                           
                  
                         
                                 
                  
                    
                           
                             
                    
                      
                             
                               
                   
                     
                            
                              
                
                  
                         
                           
                                   
                         
                           
                         
                
                                                                         
                                                             
                                                           
                                          
 

                                     
             
                
                 
                 
                             
                  
                  
                  
 

                                        
                           
                      
                             
                         
                                 
                             
                            
          
                                         
                                        
                     
    
 

                         
                            
                           
                             
                            
                            
                               
                              
                            
                           
 

const VARIANT_RECIPES                                           = {
  // Material You Expressive: superficies serenas con acentos vibrantes y rotaciones deliberadas
  expressive: {
    secondaryHueShift: 32,
    tertiaryHueShift: 118,
    quaternaryHueShift: -38,
    highlightHueShift: 168,
    surfaceTintChroma: 0.014,
    secondaryChromaScale: 0.72,
    tertiaryChromaScale: 0.96,
    accentChromaFloor: 0.11,
    accentChromaCeil: 0.24,
  },
  "tonal-spot": {
    secondaryHueShift: 6,
    tertiaryHueShift: 60,
    quaternaryHueShift: -24,
    highlightHueShift: 150,
    surfaceTintChroma: 0.01,
    secondaryChromaScale: 0.45,
    tertiaryChromaScale: 0.72,
    accentChromaFloor: 0.08,
    accentChromaCeil: 0.2,
  },
  vibrant: {
    secondaryHueShift: 22,
    tertiaryHueShift: 86,
    quaternaryHueShift: -44,
    highlightHueShift: 175,
    surfaceTintChroma: 0.018,
    secondaryChromaScale: 0.85,
    tertiaryChromaScale: 1.05,
    accentChromaFloor: 0.14,
    accentChromaCeil: 0.28,
  },
  neutral: {
    secondaryHueShift: 0,
    tertiaryHueShift: 30,
    quaternaryHueShift: -18,
    highlightHueShift: 140,
    surfaceTintChroma: 0.005,
    secondaryChromaScale: 0.28,
    tertiaryChromaScale: 0.42,
    accentChromaFloor: 0.04,
    accentChromaCeil: 0.12,
  },
  fidelity: {
    secondaryHueShift: 12,
    tertiaryHueShift: 72,
    quaternaryHueShift: -30,
    highlightHueShift: 180,
    surfaceTintChroma: 0.011,
    secondaryChromaScale: 0.6,
    tertiaryChromaScale: 0.85,
    accentChromaFloor: 0.06,
    accentChromaCeil: 0.26,
  },
};

function wrapHue(h        )         {
  return ((h % 360) + 360) % 360;
}

function normalizeSeeds(accents                            )           {
  const rawList = typeof accents === "string" ? [accents] : [...accents];
  const cleaned = rawList
    .map((entry) => entry?.trim())
    .filter((entry)                  => Boolean(entry))
    .slice(0, 5)
    .map((hex) => normalizeHex(hex));

  return cleaned.length > 0 ? cleaned : ["#3b5bdb"];
}

function deriveFiveSeedOklch(
  seeds                   ,
  recipe               ,
)                                                               {
  const base = hexToOklch(seeds[0]);
  const baseC = clamp(base.c, recipe.accentChromaFloor, recipe.accentChromaCeil);

  const s1             = { l: base.l, c: baseC, h: wrapHue(base.h) };
  const s2             = seeds[1]
    ? hexToOklch(seeds[1])
    : {
        l: clamp(base.l, 0.45, 0.68),
        c: clamp(baseC * recipe.secondaryChromaScale, 0.04, 0.2),
        h: wrapHue(base.h + recipe.secondaryHueShift),
      };
  const s3             = seeds[2]
    ? hexToOklch(seeds[2])
    : {
        l: clamp(base.l, 0.45, 0.68),
        c: clamp(baseC * recipe.tertiaryChromaScale, 0.08, 0.24),
        h: wrapHue(base.h + recipe.tertiaryHueShift),
      };
  const s4             = seeds[3]
    ? hexToOklch(seeds[3])
    : {
        l: clamp(base.l, 0.48, 0.7),
        c: clamp(baseC * 0.82, 0.07, 0.22),
        h: wrapHue(base.h + recipe.quaternaryHueShift),
      };
  const s5             = seeds[4]
    ? hexToOklch(seeds[4])
    : {
        l: clamp(base.l, 0.48, 0.72),
        c: clamp(baseC * 0.9, 0.08, 0.24),
        h: wrapHue(base.h + recipe.highlightHueShift),
      };

  return [s1, s2, s3, s4, s5];
}

function contrastTargets(tier              ) {
  if (tier === "high") {
    return { bodyWcag: 7.0, bodyApca: 75, subWcag: 5.5, subApca: 65, uiWcag: 4.5, uiApca: 55 };
  }
  if (tier === "medium") {
    return { bodyWcag: 5.5, bodyApca: 68, subWcag: 4.8, subApca: 62, uiWcag: 4.5, uiApca: 52 };
  }
  return { bodyWcag: 4.5, bodyApca: 60, subWcag: 4.5, subApca: 60, uiWcag: 3.2, uiApca: 45 };
}

function buildRolePair(
  seed            ,
  mode           ,
  surfaceHex        ,
  tier              ,
)   
               
                 
                    
                      
  {
  const targets = contrastTargets(tier);
  const rawMainL = mode === "light" ? (tier === "high" ? 0.36 : 0.47) : (tier === "high" ? 0.84 : 0.76);
  const rawMainC = clamp(seed.c, 0.06, mode === "light" ? 0.23 : 0.2);
  const rawMain = oklchToHex({ l: rawMainL, c: rawMainC, h: seed.h });

  const mainRes = ensureDualContrast(rawMain, surfaceHex, {
    minWcag: targets.bodyWcag,
    minApca: targets.bodyApca,
  });
  const onMainPick = pickOnAccentColor(mainRes.fgHex);
  const onMain = ensureDualContrast(onMainPick.onAccent, mainRes.fgHex, {
    minWcag: targets.bodyWcag,
    minApca: targets.bodyApca,
  }).fgHex;

  const containerL = mode === "light" ? (tier === "high" ? 0.88 : 0.91) : (tier === "high" ? 0.32 : 0.27);
  const containerC = clamp(seed.c * (mode === "light" ? 0.36 : 0.42), 0.025, 0.095);
  const container = oklchToHex({ l: containerL, c: containerC, h: seed.h });

  const onContainerSeed = oklchToHex({
    l: mode === "light" ? 0.22 : 0.92,
    c: clamp(seed.c * 0.45, 0.02, 0.09),
    h: seed.h,
  });
  const onContainer = ensureDualContrast(onContainerSeed, container, {
    minWcag: targets.bodyWcag,
    minApca: targets.bodyApca,
  }).fgHex;

  return {
    main: mainRes.fgHex,
    onMain,
    container,
    onContainer,
  };
}

function buildModePalette(
  mode           ,
  fiveSeeds                                                                       ,
  recipe               ,
  tier              ,
  scale12                                ,
)                                                                {
  const [pSeed, sSeed, tSeed, qSeed, hSeed] = fiveSeeds;
  const targets = contrastTargets(tier);
  const tintH = pSeed.h;
  const tintC = tier === "high" ? recipe.surfaceTintChroma * 0.5 : recipe.surfaceTintChroma;

  const surface = oklchToHex({
    l: mode === "light" ? 0.985 : 0.145,
    c: tintC * 0.65,
    h: tintH,
  });
  const surfaceDim = oklchToHex({
    l: mode === "light" ? 0.925 : 0.12,
    c: tintC * 0.9,
    h: tintH,
  });
  const surfaceBright = oklchToHex({
    l: mode === "light" ? 0.994 : 0.255,
    c: tintC * 0.55,
    h: tintH,
  });
  const surfaceContainerLowest = oklchToHex({
    l: mode === "light" ? 1.0 : 0.11,
    c: tintC * 0.25,
    h: tintH,
  });
  const surfaceContainerLow = oklchToHex({
    l: mode === "light" ? 0.968 : 0.175,
    c: tintC * 0.85,
    h: tintH,
  });
  const surfaceContainer = oklchToHex({
    l: mode === "light" ? 0.948 : 0.205,
    c: tintC * 1.05,
    h: tintH,
  });
  const surfaceContainerHigh = oklchToHex({
    l: mode === "light" ? 0.926 : 0.24,
    c: tintC * 1.2,
    h: tintH,
  });
  const surfaceContainerHighest = oklchToHex({
    l: mode === "light" ? 0.902 : 0.28,
    c: tintC * 1.35,
    h: tintH,
  });

  const onSurface = ensureDualContrast(
    oklchToHex({ l: mode === "light" ? 0.16 : 0.94, c: tintC * 0.7, h: tintH }),
    surface,
    { minWcag: Math.max(7.0, targets.bodyWcag), minApca: 75 },
  ).fgHex;

  const onSurfaceVariant = ensureDualContrast(
    oklchToHex({ l: mode === "light" ? 0.36 : 0.78, c: tintC * 1.2, h: tintH }),
    surfaceContainer,
    { minWcag: targets.subWcag, minApca: targets.subApca },
  ).fgHex;

  const outline = ensureDualContrast(
    oklchToHex({ l: mode === "light" ? 0.5 : 0.62, c: tintC * 1.5, h: tintH }),
    surface,
    { minWcag: targets.uiWcag, minApca: targets.uiApca },
  ).fgHex;

  const outlineVariant = oklchToHex({
    l: mode === "light" ? (tier === "high" ? 0.66 : 0.82) : (tier === "high" ? 0.44 : 0.33),
    c: tintC * 1.4,
    h: tintH,
  });

  const primary = buildRolePair(pSeed, mode, surface, tier);
  const secondary = buildRolePair(sSeed, mode, surface, tier);
  const tertiary = buildRolePair(tSeed, mode, surface, tier);

  // Error semántico calibrado (rojo carmesí perceptual OKLCH ~27°)
  const errorSeed             = { l: 0.52, c: 0.2, h: 26 };
  const error = buildRolePair(errorSeed, mode, surface, tier);

  const inverseSurface = oklchToHex({
    l: mode === "light" ? 0.21 : 0.93,
    c: tintC * 0.7,
    h: tintH,
  });
  const inverseOnSurface = ensureDualContrast(
    oklchToHex({ l: mode === "light" ? 0.95 : 0.16, c: tintC * 0.4, h: tintH }),
    inverseSurface,
    { minWcag: targets.bodyWcag, minApca: targets.bodyApca },
  ).fgHex;
  const inversePrimary = ensureDualContrast(
    oklchToHex({ l: mode === "light" ? 0.8 : 0.44, c: clamp(pSeed.c, 0.08, 0.2), h: pSeed.h }),
    inverseSurface,
    { minWcag: targets.bodyWcag, minApca: targets.bodyApca },
  ).fgHex;

  // 5 acentos complementarios armonizados (todos verificados contra `surface`)
  const accent4 = ensureDualContrast(
    oklchToHex({ l: mode === "light" ? 0.46 : 0.76, c: clamp(qSeed.c, 0.08, 0.22), h: qSeed.h }),
    surface,
    { minWcag: targets.bodyWcag, minApca: targets.bodyApca },
  ).fgHex;
  const accent5 = ensureDualContrast(
    oklchToHex({ l: mode === "light" ? 0.46 : 0.76, c: clamp(hSeed.c, 0.08, 0.22), h: hSeed.h }),
    surface,
    { minWcag: targets.bodyWcag, minApca: targets.bodyApca },
  ).fgHex;

  const palette                      = {
    mode,
    surface,
    surfaceDim,
    surfaceBright,
    surfaceContainerLowest,
    surfaceContainerLow,
    surfaceContainer,
    surfaceContainerHigh,
    surfaceContainerHighest,
    onSurface,
    onSurfaceVariant,
    outline,
    outlineVariant,
    primary: primary.main,
    onPrimary: primary.onMain,
    primaryContainer: primary.container,
    onPrimaryContainer: primary.onContainer,
    secondary: secondary.main,
    onSecondary: secondary.onMain,
    secondaryContainer: secondary.container,
    onSecondaryContainer: secondary.onContainer,
    tertiary: tertiary.main,
    onTertiary: tertiary.onMain,
    tertiaryContainer: tertiary.container,
    onTertiaryContainer: tertiary.onContainer,
    error: error.main,
    onError: error.onMain,
    errorContainer: error.container,
    onErrorContainer: error.onContainer,
    inverseSurface,
    inverseOnSurface,
    inversePrimary,
    scrim: mode === "dark" ? "#050507" : "#0b0c0f",
    accents: [primary.main, secondary.main, tertiary.main, accent4, accent5],
    scale12,
  };

  const pairs                                                                          = [
    ["onSurface/surface", "Texto principal / Superficie", "onSurface", "surface", palette.onSurface, palette.surface, targets.bodyWcag, 75],
    ["onSurfaceVariant/container", "Texto secundario / Contenedor", "onSurfaceVariant", "surfaceContainer", palette.onSurfaceVariant, palette.surfaceContainer, targets.subWcag, targets.subApca],
    ["primary/surface", "Primario / Superficie", "primary", "surface", palette.primary, palette.surface, targets.bodyWcag, targets.bodyApca],
    ["onPrimary/primary", "Texto sobre Primario", "onPrimary", "primary", palette.onPrimary, palette.primary, targets.bodyWcag, targets.bodyApca],
    ["onPrimaryContainer/primaryContainer", "Texto en Contenedor Primario", "onPrimaryContainer", "primaryContainer", palette.onPrimaryContainer, palette.primaryContainer, targets.bodyWcag, targets.bodyApca],
    ["onSecondary/secondary", "Texto sobre Secundario", "onSecondary", "secondary", palette.onSecondary, palette.secondary, targets.bodyWcag, targets.bodyApca],
    ["onSecondaryContainer/secondaryContainer", "Texto en Contenedor Secundario", "onSecondaryContainer", "secondaryContainer", palette.onSecondaryContainer, palette.secondaryContainer, targets.bodyWcag, targets.bodyApca],
    ["onTertiary/tertiary", "Texto sobre Terciario", "onTertiary", "tertiary", palette.onTertiary, palette.tertiary, targets.bodyWcag, targets.bodyApca],
    ["onError/error", "Texto sobre Error", "onError", "error", palette.onError, palette.error, targets.bodyWcag, targets.bodyApca],
    ["inverseOnSurface/inverseSurface", "Superficie Inversa", "inverseOnSurface", "inverseSurface", palette.inverseOnSurface, palette.inverseSurface, targets.bodyWcag, targets.bodyApca],
  ];

  const audit                       = pairs.map(([id, label, fgRole, bgRole, fg, bg, minWcag, minApca]) => {
    const result = evaluateDualContrast(fg, bg);
    return {
      id,
      label,
      fgRole,
      bgRole,
      result,
      minWcag,
      minApca,
      passes: result.wcagRatio >= minWcag && result.apcaAbs >= minApca,
    };
  });

  return { palette, audit };
}

/**
 * Genera el sistema reactivo completo de Pigmento + Material You Expressive
 * en modo claro y modo oscuro simultáneamente a partir de 1 o varios acentos.
 */
export function generateMaterialExpressiveTheme(
  input                       ,
)                        {
  const seeds = normalizeSeeds(input.accents);
  const variant                    = input.variant ?? "expressive";
  const contrast               = input.contrast ?? "standard";
  const recipe = VARIANT_RECIPES[variant];
  const fiveSeeds = deriveFiveSeedOklch(seeds, recipe);
  const dualScale = buildDualScales(seeds[0]);

  const lightBuilt = buildModePalette("light", fiveSeeds, recipe, contrast, dualScale.light);
  const darkBuilt = buildModePalette("dark", fiveSeeds, recipe, contrast, dualScale.dark);

  const allPass =
    lightBuilt.audit.every((e) => e.passes) && darkBuilt.audit.every((e) => e.passes);

  return {
    seeds,
    primarySeed: seeds[0],
    variant,
    contrast,
    dualScale,
    light: lightBuilt.palette,
    dark: darkBuilt.palette,
    audit: {
      light: lightBuilt.audit,
      dark: darkBuilt.audit,
      allPass,
    },
  };
}

/** Emite las variables CSS canónicas `--pigmento-*` y `--nui-*` para un modo activo. */
export function buildReactiveCssVariables(
  theme                       ,
  mode           ,
  options                       = {},
)   
                               
                              
                               
  {
  const palette = mode === "dark" ? theme.dark : theme.light;
  const opacity = clamp(options.opacity ?? 0.94, 0.1, 1);

  const safety = evaluateSurfaceSafety({
    textHex: palette.onSurface,
    surfaceHex: palette.surfaceContainer,
    backdropHex: palette.surface,
    accentHex: palette.primary,
    opacity,
    mode,
  });

  const vars                         = {};
  const setRole = (name        , hex        ) => {
    vars[`--pigmento-${name}`] = hex;
    vars[`--pigmento-${name}-rgb`] = rgbTupleToString(hexToRgbTuple(hex));
  };

  setRole("accent", theme.primarySeed);
  setRole("surface", palette.surface);
  setRole("surface-dim", palette.surfaceDim);
  setRole("surface-bright", palette.surfaceBright);
  setRole("surface-container-lowest", palette.surfaceContainerLowest);
  setRole("surface-container-low", palette.surfaceContainerLow);
  setRole("surface-container", palette.surfaceContainer);
  setRole("surface-container-high", palette.surfaceContainerHigh);
  setRole("surface-container-highest", palette.surfaceContainerHighest);
  setRole("on-surface", safety.safeModeActive ? safety.safeTextHex : palette.onSurface);
  setRole("on-surface-variant", palette.onSurfaceVariant);
  setRole("outline", palette.outline);
  setRole("outline-variant", palette.outlineVariant);

  setRole("primary", safety.safeModeActive ? safety.safeAccentHex : palette.primary);
  setRole("on-primary", safety.safeModeActive ? safety.safeOnAccentHex : palette.onPrimary);
  setRole("primary-container", palette.primaryContainer);
  setRole("on-primary-container", palette.onPrimaryContainer);
  setRole("secondary", palette.secondary);
  setRole("on-secondary", palette.onSecondary);
  setRole("secondary-container", palette.secondaryContainer);
  setRole("on-secondary-container", palette.onSecondaryContainer);
  setRole("tertiary", palette.tertiary);
  setRole("on-tertiary", palette.onTertiary);
  setRole("tertiary-container", palette.tertiaryContainer);
  setRole("on-tertiary-container", palette.onTertiaryContainer);
  setRole("error", palette.error);
  setRole("on-error", palette.onError);
  setRole("error-container", palette.errorContainer);
  setRole("on-error-container", palette.onErrorContainer);
  setRole("inverse-surface", palette.inverseSurface);
  setRole("inverse-on-surface", palette.inverseOnSurface);
  setRole("inverse-primary", palette.inversePrimary);

  // 5 acentos complementarios
  palette.accents.forEach((hex, idx) => {
    setRole(`accent-${idx + 1}`, hex);
  });

  // Escala perceptual de 12 pasos OKLCH
  for (const step of palette.scale12) {
    vars[`--pigmento-step-${step.step}`] = step.hex;
    vars[`--pigmento-step-${step.step}-oklch`] = step.oklch;
  }

  // Metadatos y seguridad
  vars["--pigmento-scrim"] = safety.scrimOverlay;
  vars["--pigmento-safe-mode"] = safety.safeModeActive ? "1" : "0";
  vars["--pigmento-seed-oklch"] = formatOklchCss(hexToOklch(theme.primarySeed));

  // Contrato neutro --nui-* sincronizado automáticamente
  const setNui = (name        , hex        ) => {
    vars[`--nui-${name}`] = hex;
    vars[`--nui-${name}-rgb`] = rgbTupleToString(hexToRgbTuple(hex));
  };
  setNui("bg", palette.surface);
  setNui("surface", palette.surfaceContainerLowest);
  setNui("surface-2", palette.surfaceContainer);
  setNui("surface-3", palette.surfaceContainerHigh);
  setNui("fg", safety.safeModeActive ? safety.safeTextHex : palette.onSurface);
  setNui("fg-muted", palette.onSurfaceVariant);
  setNui("border", palette.outlineVariant);
  setNui("border-strong", palette.outline);
  setNui("accent", safety.safeModeActive ? safety.safeAccentHex : palette.primary);
  setNui("on-accent", safety.safeModeActive ? safety.safeOnAccentHex : palette.onPrimary);
  setNui("accent-container", palette.primaryContainer);
  setNui("on-accent-container", palette.onPrimaryContainer);
  setNui("secondary", palette.secondary);
  setNui("tertiary", palette.tertiary);
  setNui("error", palette.error);

  return { vars, safety, palette };
}

/** Aplica el tema reactivo de Pigmento al nodo raíz o contenedor objetivo. */
export function applyReactivePigmento(
  target             ,
  theme                       ,
  mode           ,
  options                       = {},
)                      {
  const { vars, safety } = buildReactiveCssVariables(theme, mode, options);
  for (const [k, v] of Object.entries(vars)) {
    target.style.setProperty(k, v);
  }
  target.dataset.mode = mode;
  target.dataset.pigmentoVariant = theme.variant;
  target.dataset.pigmentoContrast = theme.contrast;
  target.dataset.pigmentoSafe = safety.safeModeActive ? safety.severity : "ok";
  return safety;
}

/** Exporta un bloque CSS listo para copiar/pegar con ambos modos (`light` y `dark`). */
export function exportPigmentoCss(theme                       )         {
  const lightVars = buildReactiveCssVariables(theme, "light").vars;
  const darkVars = buildReactiveCssVariables(theme, "dark").vars;
  const formatEntries = (rec                        ) =>
    Object.entries(rec)
      .map(([k, v]) => `  ${k}: ${v};`)
      .join("\n");

  return [
    `/* Nostalgia · Pigmento (Material You Expressive · ${theme.variant} · semillas: ${theme.seeds.join(", ")}) */`,
    `:root, [data-mode="light"] {\n  color-scheme: light;\n${formatEntries(lightVars)}\n}`,
    `\n[data-mode="dark"] {\n  color-scheme: dark;\n${formatEntries(darkVars)}\n}`,
  ].join("\n");
}
