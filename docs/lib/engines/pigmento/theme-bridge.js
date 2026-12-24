/**
 * Pigmento — Puente neutro de paletas validadas y emisión de variables CSS
 * (`--pigmento-*` y `--nui-*`), sin acoplamiento a presets de aplicaciones consumidoras.
 */

import { buildDualScales, hexToRgbTuple, rgbTupleToString } from "./scales.js";
import {
  adaptAccentForTheme,
  ensureDualContrast,
  evaluateSurfaceSafety,
  pickOnAccentColor,
                           
} from "./contrast-wcag-apca.js";

                                  
             
                  
                   
                   
             
                  
                 
                       
                 
 

                                       
             
                  
                   
                   
             
                  
                 
                       
                 
                   
 

/**
 * Verifica y corrige una paleta personalizada garantizando cumplimiento dual
 * WCAG 2.1 AA (>= 4.5:1) y APCA (|Lc| >= 60 cuerpo / >= 75 principal).
 */
export function buildVerifiedPalette(p                 )                       {
  const safeAccent = ensureDualContrast(p.accent, p.surface, { minWcag: 4.5, minApca: 60 }).fgHex;
  const onAccent = pickOnAccentColor(safeAccent).onAccent;
  const safeFg = ensureDualContrast(p.fg, p.surface, { minWcag: 7.0, minApca: 75 }).fgHex;
  const safeMuted = ensureDualContrast(p.fgMuted, p.surface, { minWcag: 4.5, minApca: 60 }).fgHex;

  return {
    bg: p.bg,
    surface: p.surface,
    surface2: p.surface2,
    surface3: p.surface3,
    fg: safeFg,
    fgMuted: safeMuted,
    border: p.border,
    borderStrong: p.borderStrong,
    accent: safeAccent,
    onAccent,
  };
}

export function buildCssColorVariables(
  palette                      ,
  mode                  ,
  options                                                  = {},
)   
                               
                              
  {
  const baseAccent = options.accentHex ?? palette.accent;
  const adapted = adaptAccentForTheme(baseAccent, mode, palette.surface);
  const opacity = options.opacity ?? 0.94;
  const safety = evaluateSurfaceSafety({
    textHex: palette.fg,
    surfaceHex: palette.surface,
    backdropHex: palette.bg,
    accentHex: adapted.hex,
    opacity,
    mode,
  });

  const scales = buildDualScales(adapted.hex);
  const activeScale = mode === "dark" ? scales.dark : scales.light;

  const vars                         = {};
  const setPair = (name        , hex        ) => {
    vars[`--nui-${name}`] = hex;
    vars[`--nui-${name}-rgb`] = rgbTupleToString(hexToRgbTuple(hex));
  };

  setPair("bg", palette.bg);
  setPair("surface", palette.surface);
  setPair("surface-2", palette.surface2);
  setPair("surface-3", palette.surface3);
  setPair("fg", safety.safeModeActive ? safety.safeTextHex : palette.fg);
  setPair("fg-muted", palette.fgMuted);
  setPair("border", palette.border);
  setPair("border-strong", palette.borderStrong);
  setPair("accent", safety.safeModeActive ? safety.safeAccentHex : adapted.hex);
  setPair("on-accent", safety.safeModeActive ? safety.safeOnAccentHex : adapted.onAccent);

  vars["--pigmento-scrim"] = safety.scrimOverlay;
  vars["--pigmento-safe-mode"] = safety.safeModeActive ? "1" : "0";

  for (const step of activeScale) {
    vars[`--pigmento-step-${step.step}`] = step.hex;
  }

  return { vars, safety };
}

export function applyPigmentoToRoot(
  root             ,
  palette                      ,
  mode                  ,
  options                                                  = {},
)                      {
  const { vars, safety } = buildCssColorVariables(palette, mode, options);
  for (const [k, v] of Object.entries(vars)) {
    root.style.setProperty(k, v);
  }
  root.dataset.mode = mode;
  root.dataset.pigmentoSafe = safety.safeModeActive ? safety.severity : "ok";
  return safety;
}
