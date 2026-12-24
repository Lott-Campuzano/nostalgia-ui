"use client";

/**
 * usePigmento — Hook de React para Material You Expressive reactivo en OKLCH:
 * 1 o varios acentos → modos claro y oscuro, 12 pasos, 5 acentos complementarios
 * y matriz de contraste dual WCAG 2.1 AA + APCA.
 */
import { useEffect, useMemo } from "react";
import {
  applyReactivePigmento,
  buildReactiveCssVariables,
  generateMaterialExpressiveTheme,
  type ColorMode,
  type ContrastTier,
  type ExpressiveVariant,
} from "../../../../engines/pigmento/index.ts";

export interface UsePigmentoOptions {
  accents: string | readonly string[];
  mode: ColorMode;
  variant?: ExpressiveVariant;
  contrast?: ContrastTier;
  opacity?: number;
  applyToDocument?: boolean;
}

export function usePigmento({
  accents,
  mode,
  variant = "expressive",
  contrast = "standard",
  opacity = 0.94,
  applyToDocument = true,
}: UsePigmentoOptions) {
  const theme = useMemo(
    () => generateMaterialExpressiveTheme({ accents, variant, contrast, opacity }),
    [accents, variant, contrast, opacity],
  );

  const computed = useMemo(
    () => buildReactiveCssVariables(theme, mode, { opacity }),
    [theme, mode, opacity],
  );

  useEffect(() => {
    if (!applyToDocument || typeof document === "undefined") return;
    applyReactivePigmento(document.documentElement, theme, mode, { opacity });
  }, [applyToDocument, theme, mode, opacity]);

  return {
    theme,
    palette: computed.palette,
    cssVars: computed.vars,
    safety: computed.safety,
    audit: mode === "dark" ? theme.audit.dark : theme.audit.light,
    allPass: theme.audit.allPass,
  };
}
