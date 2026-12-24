/**
 * Serifa — Kits curados y presets neutros de tipografía (máx. 3 familias, cero Helvetica).
 */

import {
  assertValidFontPalette,
  MAX_SERIFA_FAMILIES,
  resolveSerifaFromSeed,
  type FontMood,
  type SerifaResolvedSystem,
} from "./graph.ts";
import { buildKitSearchLinks, type FontSearchLink } from "./search-links.ts";

export type SerifaMood = FontMood;

export interface SerifaFontKit {
  id: string;
  name: string;
  mood: SerifaMood;
  seedFamily: string;
  rationale: string;
  fonts: readonly [string, string, string];
  displayStack: string;
  sansStack: string;
  monoStack: string;
  googleFontsHref: string | null;
  searchLinks: FontSearchLink[];
}

export const MAX_FONTS_PER_PALETTE = MAX_SERIFA_FAMILIES;
export { assertValidFontPalette };

export const NEUTRAL_FONT_PRESETS: readonly { id: string; label: string; seed: string; mood: SerifaMood }[] = [
  { id: "editorial", label: "Editorial", seed: "Fraunces", mood: "editorial" },
  { id: "moderno", label: "Producto moderno", seed: "Space Grotesk", mood: "moderno" },
  { id: "expresivo", label: "Expresivo", seed: "Bricolage Grotesque", mood: "expresivo" },
  { id: "humanista", label: "Lectura humanista", seed: "Newsreader", mood: "humanista" },
  { id: "tecnico", label: "Técnico / Consola", seed: "JetBrains Mono", mood: "tecnico" },
] as const;

export function buildKitFromSeed(
  id: string,
  name: string,
  seed: string,
  mood: SerifaMood,
): SerifaFontKit {
  const resolved: SerifaResolvedSystem = resolveSerifaFromSeed(seed, { mood, presetId: id });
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
  preferredMood: SerifaMood = "editorial",
): [SerifaFontKit, SerifaFontKit, SerifaFontKit] {
  const ordered = [
    ...NEUTRAL_FONT_PRESETS.filter((p) => p.mood === preferredMood),
    ...NEUTRAL_FONT_PRESETS.filter((p) => p.mood !== preferredMood),
  ].slice(0, 3);

  const kits = ordered.map((p) => buildKitFromSeed(`serifa-${p.id}`, p.label, p.seed, p.mood));
  return [kits[0], kits[1], kits[2]];
}
