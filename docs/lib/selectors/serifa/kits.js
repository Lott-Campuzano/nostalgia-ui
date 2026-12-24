/**
 * Serifa — Kits curados y presets neutros de tipografía (máx. 3 familias, cero Helvetica).
 */

import {
  assertValidFontPalette,
  MAX_SERIFA_FAMILIES,
  resolveSerifaFromSeed,
                
                            
} from "./graph.js";
import { buildKitSearchLinks,                     } from "./search-links.js";

                                  

                                
             
               
                   
                     
                    
                                           
                       
                    
                    
                                 
                                
 

export const MAX_FONTS_PER_PALETTE = MAX_SERIFA_FAMILIES;
export { assertValidFontPalette };

export const NEUTRAL_FONT_PRESETS                                                                           = [
  { id: "editorial", label: "Editorial", seed: "Fraunces", mood: "editorial" },
  { id: "moderno", label: "Producto moderno", seed: "Space Grotesk", mood: "moderno" },
  { id: "expresivo", label: "Expresivo", seed: "Bricolage Grotesque", mood: "expresivo" },
  { id: "humanista", label: "Lectura humanista", seed: "Newsreader", mood: "humanista" },
  { id: "tecnico", label: "Técnico / Consola", seed: "JetBrains Mono", mood: "tecnico" },
]         ;

export function buildKitFromSeed(
  id        ,
  name        ,
  seed        ,
  mood            ,
)                {
  const resolved                       = resolveSerifaFromSeed(seed, { mood, presetId: id });
  return {
    id,
    name,
    mood,
    seedFamily: resolved.seedFamily,
    rationale: resolved.rationale,
    fonts: resolved.fonts,
    displayStack: resolved.displayStack,
    sansStack: resolved.sansStack,
    monoStack: resolved.monoStack,
    googleFontsHref: resolved.googleFontsHref,
    searchLinks: buildKitSearchLinks(resolved.fonts),
  };
}

export function generateSerifaKits(
  preferredMood             = "editorial",
)                                                {
  const ordered = [
    ...NEUTRAL_FONT_PRESETS.filter((p) => p.mood === preferredMood),
    ...NEUTRAL_FONT_PRESETS.filter((p) => p.mood !== preferredMood),
  ].slice(0, 3);

  const kits = ordered.map((p) => buildKitFromSeed(`serifa-${p.id}`, p.label, p.seed, p.mood));
  return [kits[0], kits[1], kits[2]];
}
