"use client";

/**
 * useSerifa — Hook de React para el grafo de compatibilidad tipográfica desde 1 semilla
 * y el contrato desacoplado `data-font-preset` (máx. 3 familias, cero Helvetica).
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  applySerifaPreset,
  generateSerifaKits,
  NEUTRAL_FONT_PRESETS,
  resetSerifaPreset,
  resolveFontPreset,
  SERIFA_FONT_GRAPH,
  type NeutralFontPresetId,
  type SerifaMood,
} from "../../../../selectors/serifa/index.ts";

export interface UseSerifaOptions {
  initialSeedOrPreset?: NeutralFontPresetId;
  mood?: SerifaMood;
  applyToDocument?: boolean;
}

export function useSerifa({
  initialSeedOrPreset = "editorial",
  mood = "editorial",
  applyToDocument = true,
}: UseSerifaOptions = {}) {
  const [seedOrPreset, setSeedOrPreset] = useState<NeutralFontPresetId>(initialSeedOrPreset);

  const resolved = useMemo(
    () => resolveFontPreset(seedOrPreset, { mood }),
    [seedOrPreset, mood],
  );
  const kits = useMemo(() => generateSerifaKits(mood), [mood]);

  useEffect(() => {
    if (!applyToDocument || typeof document === "undefined") return;
    applySerifaPreset(document.documentElement, seedOrPreset, { mood });
  }, [applyToDocument, seedOrPreset, mood]);

  const resetTypography = useCallback(() => {
    setSeedOrPreset("editorial");
    if (applyToDocument && typeof document !== "undefined") {
      resetSerifaPreset(document.documentElement);
    }
  }, [applyToDocument]);

  return {
    seedOrPreset,
    setSeedOrPreset,
    resolved,
    kits,
    presets: NEUTRAL_FONT_PRESETS,
    fontGraph: SERIFA_FONT_GRAPH,
    resetTypography,
  };
}
