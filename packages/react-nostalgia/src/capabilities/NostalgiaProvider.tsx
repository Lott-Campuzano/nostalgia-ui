"use client";

/**
 * NostalgiaProvider — Contexto global de Pigmento (Material You Expressive),
 * Serifa (`data-font-preset`), preferencias del sistema (`prefers-reduced-motion`,
 * `prefers-reduced-transparency`, `prefers-contrast: more`) y toggle global de Bajo consumo.
 */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  applyReactivePigmento,
  generateMaterialExpressiveTheme,
  type ColorMode,
  type ContrastTier,
  type ExpressiveVariant,
  type ReactivePigmentoTheme,
} from "../../../../engines/pigmento/index.ts";
import {
  applySerifaPreset,
  resolveFontPreset,
  type NeutralFontPresetId,
  type SerifaResolvedSystem,
} from "../../../../selectors/serifa/index.ts";

export interface NostalgiaContextValue {
  mode: ColorMode;
  setMode: (mode: ColorMode) => void;
  toggleMode: () => void;
  accents: string[];
  setAccents: (accents: string[]) => void;
  variant: ExpressiveVariant;
  setVariant: (variant: ExpressiveVariant) => void;
  contrast: ContrastTier;
  setContrast: (contrast: ContrastTier) => void;
  fontPreset: NeutralFontPresetId;
  setFontPreset: (preset: NeutralFontPresetId) => void;
  lowPower: boolean;
  setLowPower: (lowPower: boolean) => void;
  toggleLowPower: () => void;
  reducedMotion: boolean;
  reducedTransparency: boolean;
  highContrast: boolean;
  theme: ReactivePigmentoTheme;
  typography: SerifaResolvedSystem;
}

const NostalgiaContext = createContext<NostalgiaContextValue | null>(null);

export interface NostalgiaProviderProps {
  initialMode?: ColorMode;
  initialAccents?: string[];
  initialVariant?: ExpressiveVariant;
  initialContrast?: ContrastTier;
  initialFontPreset?: NeutralFontPresetId;
  initialLowPower?: boolean;
  applyToDocument?: boolean;
  children: ReactNode;
}

export function NostalgiaProvider({
  initialMode = "light",
  initialAccents = ["#3b5bdb"],
  initialVariant = "expressive",
  initialContrast = "standard",
  initialFontPreset = "editorial",
  initialLowPower = false,
  applyToDocument = true,
  children,
}: NostalgiaProviderProps) {
  const [mode, setMode] = useState<ColorMode>(initialMode);
  const [accents, setAccents] = useState<string[]>(initialAccents);
  const [variant, setVariant] = useState<ExpressiveVariant>(initialVariant);
  const [contrast, setContrast] = useState<ContrastTier>(initialContrast);
  const [fontPreset, setFontPreset] = useState<NeutralFontPresetId>(initialFontPreset);
  const [lowPower, setLowPower] = useState<boolean>(initialLowPower);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [reducedTransparency, setReducedTransparency] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqTrans = window.matchMedia("(prefers-reduced-transparency: reduce)");
    const mqContrast = window.matchMedia("(prefers-contrast: more)");
    const sync = () => {
      setReducedMotion(mqMotion.matches);
      setReducedTransparency(mqTrans.matches);
      setHighContrast(mqContrast.matches);
    };
    sync();
    mqMotion.addEventListener?.("change", sync);
    mqTrans.addEventListener?.("change", sync);
    mqContrast.addEventListener?.("change", sync);
    return () => {
      mqMotion.removeEventListener?.("change", sync);
      mqTrans.removeEventListener?.("change", sync);
      mqContrast.removeEventListener?.("change", sync);
    };
  }, []);

  const effectiveContrast: ContrastTier = highContrast ? "high" : contrast;

  const theme = useMemo(
    () =>
      generateMaterialExpressiveTheme({
        accents,
        variant,
        contrast: effectiveContrast,
      }),
    [accents, variant, effectiveContrast],
  );

  const typography = useMemo(() => resolveFontPreset(fontPreset), [fontPreset]);

  useEffect(() => {
    if (!applyToDocument || typeof document === "undefined") return;
    const root = document.documentElement;
    applyReactivePigmento(root, theme, mode, {
      opacity: lowPower || reducedTransparency ? 0.99 : 0.94,
    });
    applySerifaPreset(root, fontPreset);
    root.dataset.nostalgiaLowPower = lowPower ? "true" : "false";
  }, [applyToDocument, theme, mode, fontPreset, lowPower, reducedTransparency]);

  const value = useMemo<NostalgiaContextValue>(
    () => ({
      mode,
      setMode,
      toggleMode: () => setMode((m) => (m === "light" ? "dark" : "light")),
      accents,
      setAccents,
      variant,
      setVariant,
      contrast: effectiveContrast,
      setContrast,
      fontPreset,
      setFontPreset,
      lowPower,
      setLowPower,
      toggleLowPower: () => setLowPower((v) => !v),
      reducedMotion,
      reducedTransparency,
      highContrast,
      theme,
      typography,
    }),
    [
      mode,
      accents,
      variant,
      effectiveContrast,
      fontPreset,
      lowPower,
      reducedMotion,
      reducedTransparency,
      highContrast,
      theme,
      typography,
    ],
  );

  return <NostalgiaContext.Provider value={value}>{children}</NostalgiaContext.Provider>;
}

export function useNostalgiaContext(): NostalgiaContextValue | null {
  return useContext(NostalgiaContext);
}
