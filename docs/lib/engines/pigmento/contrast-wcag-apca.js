/**
 * Pigmento — Validador dual de contraste WCAG 2.1 AA y APCA (W3 0.0.98G-4g)
 * más modo de seguridad automático ante valores extremos de opacidad o acento.
 */

import {
  clamp,
  hexToOklch,
  hexToRgbTuple,
  normalizeHex,
  oklchToHex,
  rgbToHex,
  rgbTupleToString,
} from "./scales.js";

                                     
                
                
                    
                 
                  
                        
                           
                          
                           
                             
 

                                            
                   
                   
 

                                     
                  
                     
                      
                    
                                                                
                  
                         
 

                                      
                          
                                          
                         
                              
                                   
                                     
                             
                      
                        
                          
                       
 

function linearizeWcagChannel(channel255        )         {
  const s = channel255 / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** Luminancia relativa exacta según W3C WCAG 2.1. */
export function relativeLuminance(hex        )         {
  const [r, g, b] = hexToRgbTuple(hex);
  return (
    0.2126 * linearizeWcagChannel(r) +
    0.7152 * linearizeWcagChannel(g) +
    0.0722 * linearizeWcagChannel(b)
  );
}

/** Relación de contraste WCAG 2.1 (rango 1.0 a 21.0). */
export function contrastRatio(hexA        , hexB        )         {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

/**
 * Contraste perceptual APCA W3 (algoritmo 0.0.98G-4g).
 * - Positivo: texto oscuro sobre fondo claro (BoW).
 * - Negativo: texto claro sobre fondo oscuro (WoB).
 * Umbrales de referencia: |Lc| >= 45 texto grande/UI, |Lc| >= 60 cuerpo, |Lc| >= 75 lectura crítica.
 */
export function apcaContrast(textHex        , bgHex        )         {
  const [tr, tg, tb] = hexToRgbTuple(textHex);
  const [br, bg, bb] = hexToRgbTuple(bgHex);

  const mainTRC = 2.4;
  const rCo = 0.2126729;
  const gCo = 0.7151522;
  const bCo = 0.072175;

  let yTxt =
    Math.pow(tr / 255, mainTRC) * rCo +
    Math.pow(tg / 255, mainTRC) * gCo +
    Math.pow(tb / 255, mainTRC) * bCo;
  let yBg =
    Math.pow(br / 255, mainTRC) * rCo +
    Math.pow(bg / 255, mainTRC) * gCo +
    Math.pow(bb / 255, mainTRC) * bCo;

  const blkThrs = 0.022;
  const blkClmp = 1.414;
  if (yTxt < blkThrs) yTxt += Math.pow(blkThrs - yTxt, blkClmp);
  if (yBg < blkThrs) yBg += Math.pow(blkThrs - yBg, blkClmp);

  const deltaYmin = 0.0005;
  if (Math.abs(yBg - yTxt) < deltaYmin) return 0;

  const normBG = 0.56;
  const normTXT = 0.57;
  const revTXT = 0.62;
  const revBG = 0.65;
  const scaleBoW = 1.14;
  const scaleWoB = 1.14;
  const loBoWoffset = 0.027;
  const loWoBoffset = 0.027;
  const loClip = 0.1;

  let sapc = 0;
  let outputContrast = 0;

  if (yBg > yTxt) {
    // Texto oscuro sobre fondo claro (BoW)
    sapc = (Math.pow(yBg, normBG) - Math.pow(yTxt, normTXT)) * scaleBoW;
    outputContrast = sapc < loClip ? 0 : sapc - loBoWoffset;
  } else {
    // Texto claro sobre fondo oscuro (WoB)
    sapc = (Math.pow(yBg, revBG) - Math.pow(yTxt, revTXT)) * scaleWoB;
    outputContrast = sapc > -loClip ? 0 : sapc + loWoBoffset;
  }

  return Number((outputContrast * 100).toFixed(1));
}

export function evaluateDualContrast(fgHex        , bgHex        )                     {
  const fg = normalizeHex(fgHex);
  const bg = normalizeHex(bgHex);
  const wcagRatio = contrastRatio(fg, bg);
  const apcaLc = apcaContrast(fg, bg);
  const apcaAbs = Number(Math.abs(apcaLc).toFixed(1));

  return {
    fgHex: fg,
    bgHex: bg,
    wcagRatio,
    apcaLc,
    apcaAbs,
    passesWcagAA: wcagRatio >= 4.5,
    passesWcagLarge: wcagRatio >= 3.0,
    passesApcaLarge: apcaAbs >= 45,
    passesApcaBody: apcaAbs >= 60,
    passesApcaPrimary: apcaAbs >= 75,
  };
}

/** Compone un color con alfa [0..1] sobre un fondo opaco para evaluar transparencia real. */
export function compositeAlphaOver(fgHex        , alpha        , bgHex        )         {
  const a = clamp(alpha, 0, 1);
  const [fr, fg, fb] = hexToRgbTuple(fgHex);
  const [br, bg, bb] = hexToRgbTuple(bgHex);
  return rgbToHex(
    fr * a + br * (1 - a),
    fg * a + bg * (1 - a),
    fb * a + bb * (1 - a),
  );
}

/**
 * Ajusta progresivamente la luminosidad OKLCH del primer plano hasta satisfacer
 * simultáneamente WCAG AA y APCA sin destruir el matiz original.
 */
export function ensureDualContrast(
  fgHex        ,
  bgHex        ,
  options                            = {},
)                     {
  const minWcag = options.minWcag ?? 4.5;
  const minApca = options.minApca ?? 60;
  const bg = normalizeHex(bgHex);
  let best = evaluateDualContrast(fgHex, bg);

  if (best.wcagRatio >= minWcag && best.apcaAbs >= minApca) {
    return best;
  }

  const baseOk = hexToOklch(fgHex);
  const bgLum = relativeLuminance(bg);
  const goLighter = bgLum < 0.36;

  // Búsqueda progresiva de luminosidad OKLCH preservando el tono
  for (let i = 1; i <= 48; i += 1) {
    const t = i / 48;
    const nextL = goLighter
      ? clamp(baseOk.l + (0.985 - baseOk.l) * t, 0, 0.99)
      : clamp(baseOk.l * (1 - t), 0.04, 1);
    const nextC = baseOk.c * (1 - t * 0.32);
    const candidateHex = oklchToHex({ l: nextL, c: nextC, h: baseOk.h });
    const evalRes = evaluateDualContrast(candidateHex, bg);
    if (evalRes.wcagRatio > best.wcagRatio || evalRes.apcaAbs > best.apcaAbs) {
      best = evalRes;
    }
    if (evalRes.wcagRatio >= minWcag && evalRes.apcaAbs >= minApca) {
      return evalRes;
    }
  }

  // Fallback de alto contraste extremo (tinta pura) si la semilla es muy cercana al fondo
  const pureLight = evaluateDualContrast("#ffffff", bg);
  const pureDark = evaluateDualContrast("#090909", bg);
  return pureLight.wcagRatio >= pureDark.wcagRatio ? pureLight : pureDark;
}

/** Alias retrocompatible de WCAG AA con soporte dual APCA. */
export function ensureWcagAAContrast(
  fgHex        ,
  bgHex        ,
  minRatio = 4.5,
)                                                 {
  const res = ensureDualContrast(fgHex, bgHex, {
    minWcag: minRatio,
    minApca: minRatio >= 7 ? 75 : 60,
  });
  return {
    hex: res.fgHex,
    ratio: res.wcagRatio,
    apcaLc: res.apcaLc,
  };
}

/** Selecciona el mejor color de texto sobre un acento garantizando WCAG AA + APCA. */
export function pickOnAccentColor(accentHex        )   
                   
                    
                 
  {
  const white = evaluateDualContrast("#ffffff", accentHex);
  const black = evaluateDualContrast("#090909", accentHex);
  const preferWhite =
    white.wcagRatio > black.wcagRatio ||
    (white.wcagRatio === black.wcagRatio && white.apcaAbs >= black.apcaAbs);
  const chosen = preferWhite ? white : black;
  return {
    onAccent: chosen.fgHex,
    wcagRatio: chosen.wcagRatio,
    apcaLc: chosen.apcaLc,
  };
}

/** Adapta un acento al modo claro u oscuro con validación dual WCAG AA + APCA. */
export function adaptAccentForTheme(
  hex        ,
  resolved                  ,
  surfaceHex         ,
)   
              
              
                   
                            
                           
                        
                       
  {
  const bg = surfaceHex ?? (resolved === "dark" ? "#151514" : "#ffffff");
  const adjusted = ensureDualContrast(hex, bg, { minWcag: 4.5, minApca: 60 });
  const on = pickOnAccentColor(adjusted.fgHex);

  return {
    hex: adjusted.fgHex,
    rgb: rgbTupleToString(hexToRgbTuple(adjusted.fgHex)),
    onAccent: on.onAccent,
    contrastOnSurface: adjusted.wcagRatio,
    contrastOnAccent: on.wcagRatio,
    apcaOnSurface: adjusted.apcaLc,
    apcaOnAccent: on.apcaLc,
  };
}

/**
 * Modo de seguridad de Pigmento ante valores extremos:
 * Evalúa el contraste real cuando `--ui-opacity` es muy baja o el acento elegido
 * compromete la legibilidad sobre el fondo compuesto, devolviendo alertas y
 * valores de compensación automática (tinte/scrim + piso de opacidad seguro).
 */
export function evaluateSurfaceSafety(input                    )                      {
  const safeOp = clamp(input.opacity, 0.1, 1);
  const effectiveSurfaceHex = compositeAlphaOver(input.surfaceHex, safeOp, input.backdropHex);

  const textContrast = evaluateDualContrast(input.textHex, effectiveSurfaceHex);
  const accentContrast = evaluateDualContrast(input.accentHex, effectiveSurfaceHex);

  const extremeTransparency = safeOp < 0.36;
  const textFails = !textContrast.passesWcagAA || !textContrast.passesApcaBody;
  const accentFails = !accentContrast.passesWcagAA || !accentContrast.passesApcaLarge;

  let recommendedOpacity = safeOp;
  if (extremeTransparency || textFails) {
    for (let op = Math.max(safeOp, 0.42); op <= 0.96; op += 0.04) {
      const testSurface = compositeAlphaOver(input.surfaceHex, op, input.backdropHex);
      const testText = evaluateDualContrast(input.textHex, testSurface);
      if (testText.passesWcagAA && testText.passesApcaBody) {
        recommendedOpacity = Number(op.toFixed(2));
        break;
      }
    }
    if (recommendedOpacity < 0.52) recommendedOpacity = 0.56;
  }

  const safeText = textFails
    ? ensureDualContrast(input.textHex, effectiveSurfaceHex, { minWcag: 4.5, minApca: 60 })
    : textContrast;
  const safeAccent = accentFails
    ? ensureDualContrast(input.accentHex, effectiveSurfaceHex, { minWcag: 4.5, minApca: 60 })
    : accentContrast;
  const onAcc = pickOnAccentColor(safeAccent.fgHex);

  const safeModeActive = extremeTransparency || textFails || accentFails;
  const severity                                  =
    textFails || safeOp < 0.22 ? "critical" : safeModeActive ? "warning" : "ok";

  let warning                = null;
  if (severity === "critical") {
    warning = `Modo seguridad Pigmento activo: transparencia extrema (${Math.round((1 - safeOp) * 100)}%) o contraste bajo (WCAG ${textContrast.wcagRatio}:1 · APCA Lc ${textContrast.apcaAbs}). Se refuerza el tinte protector para preservar AA/APCA.`;
  } else if (severity === "warning") {
    warning = `Aviso de contraste Pigmento: acento o traslucidez al límite (WCAG ${accentContrast.wcagRatio}:1 · APCA Lc ${accentContrast.apcaAbs}). Recomendado mantener opacidad >= ${Math.round(recommendedOpacity * 100)}%.`;
  }

  const scrimOverlay =
    input.mode === "dark"
      ? `rgba(8, 8, 10, ${safeModeActive ? 0.44 : 0.12})`
      : `rgba(255, 255, 255, ${safeModeActive ? 0.48 : 0.14})`;

  return {
    safeModeActive,
    severity,
    warning,
    effectiveSurfaceHex,
    textContrast,
    accentContrast,
    recommendedOpacity,
    safeTextHex: safeText.fgHex,
    safeAccentHex: safeAccent.fgHex,
    safeOnAccentHex: onAcc.onAccent,
    scrimOverlay,
  };
}
