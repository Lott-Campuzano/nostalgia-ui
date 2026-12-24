/**
 * Pigmento — Escalas perceptuales OKLCH automáticas para modo Claro y Oscuro.
 * Basado en el espacio OKLab/OKLCH de Björn Ottosson y referencias abiertas
 * (Radix Colors 12-step, Adobe Leonardo, OKLCH Color Picker, Catppuccin).
 */

                                                

                             
                                      
            
                                   
            
                                
            
 

                                      
                                                         
               
              
              
                
 

                                      
                  
              
                               
                              
 

const STEP_ROLES                    = [
  "app-bg",
  "subtle-bg",
  "ui-element-bg",
  "hover-ui-bg",
  "active-ui-bg",
  "subtle-border",
  "ui-border",
  "hover-border",
  "solid-accent",
  "hover-solid-accent",
  "low-contrast-text",
  "high-contrast-text",
];

const LIGHT_L_CURVE = [0.99, 0.965, 0.93, 0.895, 0.855, 0.81, 0.74, 0.64, 0.54, 0.48, 0.41, 0.22]         ;
const LIGHT_C_MULT = [0.08, 0.14, 0.24, 0.34, 0.44, 0.52, 0.62, 0.78, 1.0, 1.04, 0.86, 0.45]         ;

const DARK_L_CURVE = [0.145, 0.175, 0.22, 0.265, 0.31, 0.37, 0.44, 0.53, 0.66, 0.72, 0.82, 0.94]         ;
const DARK_C_MULT = [0.12, 0.18, 0.28, 0.38, 0.46, 0.54, 0.64, 0.78, 1.0, 0.96, 0.74, 0.28]         ;

export function clamp(value        , min        , max        )         {
  return Math.max(min, Math.min(max, value));
}

export function normalizeHex(hex        )         {
  const clean = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`.toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean.toLowerCase()}`;
  }
  return "#c44512";
}

export function hexToRgbTuple(hex        )           {
  const norm = normalizeHex(hex).slice(1);
  return [
    Number.parseInt(norm.slice(0, 2), 16),
    Number.parseInt(norm.slice(2, 4), 16),
    Number.parseInt(norm.slice(4, 6), 16),
  ];
}

export function rgbTupleToString([r, g, b]          )         {
  return `${r} ${g} ${b}`;
}

export function rgbToHex(r        , g        , b        )         {
  const c = (n        ) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

function srgbToLinear(c255        )         {
  const s = c255 / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function linearToSrgb(lin        )         {
  const v = clamp(lin, 0, 1);
  const s = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return Math.round(clamp(s, 0, 1) * 255);
}

export function hexToOklch(hex        )             {
  const [r255, g255, b255] = hexToRgbTuple(hex);
  const r = srgbToLinear(r255);
  const g = srgbToLinear(g255);
  const b = srgbToLinear(b255);

  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bb = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const C = Math.sqrt(a * a + bb * bb);
  let H = (Math.atan2(bb, a) * 180) / Math.PI;
  if (H < 0) H += 360;

  return {
    l: clamp(L, 0, 1),
    c: Math.max(0, C),
    h: Number.isFinite(H) ? H : 0,
  };
}

function oklchToLinearRgb(ok            )                           {
  const hRad = (ok.h * Math.PI) / 180;
  const a = ok.c * Math.cos(hRad);
  const b = ok.c * Math.sin(hRad);

  const l_ = ok.l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = ok.l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = ok.l - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function inSrgbGamut([r, g, b]                          )          {
  const eps = 1e-4;
  return r >= -eps && r <= 1 + eps && g >= -eps && g <= 1 + eps && b >= -eps && b <= 1 + eps;
}

/** Convierte OKLCH a Hex ajustando croma mediante búsqueda binaria dentro del gamut sRGB. */
export function oklchToHex(ok            )         {
  const L = clamp(ok.l, 0, 1);
  const H = ((ok.h % 360) + 360) % 360;
  let c = Math.max(0, ok.c);

  let rgb = oklchToLinearRgb({ l: L, c, h: H });
  if (!inSrgbGamut(rgb)) {
    let lo = 0;
    let hi = c;
    for (let i = 0; i < 16; i += 1) {
      const mid = (lo + hi) / 2;
      const candidate = oklchToLinearRgb({ l: L, c: mid, h: H });
      if (inSrgbGamut(candidate)) {
        lo = mid;
        rgb = candidate;
      } else {
        hi = mid;
      }
    }
    rgb = oklchToLinearRgb({ l: L, c: lo, h: H });
  }

  return rgbToHex(linearToSrgb(rgb[0]), linearToSrgb(rgb[1]), linearToSrgb(rgb[2]));
}

export function formatOklchCss(ok            )         {
  return `oklch(${(clamp(ok.l, 0, 1) * 100).toFixed(1)}% ${Math.max(0, ok.c).toFixed(3)} ${(((ok.h % 360) + 360) % 360).toFixed(1)})`;
}

/** Genera una escala perceptual de 12 pasos para modo claro u oscuro a partir de un color semilla. */
export function generatePerceptualScale(
  seedHex        ,
  mode                  ,
)                        {
  const base = hexToOklch(seedHex);
  const baseChroma = clamp(base.c, 0.015, 0.24);
  const lCurve = mode === "light" ? LIGHT_L_CURVE : DARK_L_CURVE;
  const cMult = mode === "light" ? LIGHT_C_MULT : DARK_C_MULT;

  return STEP_ROLES.map((role, index) => {
    const ok             = {
      l: lCurve[index],
      c: baseChroma * cMult[index],
      h: base.h,
    };
    const hex = oklchToHex(ok);
    const tuple = hexToRgbTuple(hex);
    return {
      step: (index + 1)                               ,
      role,
      hex,
      rgb: rgbTupleToString(tuple),
      oklch: formatOklchCss(hexToOklch(hex)),
    };
  });
}

/** Genera simultáneamente escalas perceptuales claro y oscuro sincronizadas para un acento/semilla. */
export function buildDualScales(seedHex        )                      {
  const norm = normalizeHex(seedHex);
  const ok = hexToOklch(norm);
  return {
    seedHex: norm,
    hue: Number(ok.h.toFixed(1)),
    light: generatePerceptualScale(norm, "light"),
    dark: generatePerceptualScale(norm, "dark"),
  };
}
