/**
 * Nostalgia v1 — Preset ligero para Tailwind CSS oficial (https://tailwindcss.com/docs).
 * Conecta utilidades Tailwind con las variables reactivas `--nui-*` y `--pigmento-*`
 * generadas por Pigmento + Material You Expressive y Serifa (`data-font-preset`).
 */

export interface NostalgiaTailwindPreset {
  theme: {
    extend: {
      colors: Record<string, string>;
      borderRadius: Record<string, string>;
      fontFamily: Record<string, string[]>;
    };
  };
}

const nostalgiaTailwindPreset: NostalgiaTailwindPreset = {
  theme: {
    extend: {
      colors: {
        // Superficies tonales M3 Expressive (Pigmento)
        surface: "rgb(var(--pigmento-surface-rgb) / <alpha-value>)",
        "surface-dim": "rgb(var(--pigmento-surface-dim-rgb) / <alpha-value>)",
        "surface-bright": "rgb(var(--pigmento-surface-bright-rgb) / <alpha-value>)",
        "surface-lowest": "rgb(var(--pigmento-surface-container-lowest-rgb) / <alpha-value>)",
        "surface-low": "rgb(var(--pigmento-surface-container-low-rgb) / <alpha-value>)",
        "surface-container": "rgb(var(--pigmento-surface-container-rgb) / <alpha-value>)",
        "surface-high": "rgb(var(--pigmento-surface-container-high-rgb) / <alpha-value>)",
        "surface-highest": "rgb(var(--pigmento-surface-container-highest-rgb) / <alpha-value>)",
        "on-surface": "rgb(var(--pigmento-on-surface-rgb) / <alpha-value>)",
        "on-surface-variant": "rgb(var(--pigmento-on-surface-variant-rgb) / <alpha-value>)",
        // Roles semánticos de acento
        primary: "rgb(var(--pigmento-primary-rgb) / <alpha-value>)",
        "on-primary": "rgb(var(--pigmento-on-primary-rgb) / <alpha-value>)",
        "primary-container": "rgb(var(--pigmento-primary-container-rgb) / <alpha-value>)",
        "on-primary-container": "rgb(var(--pigmento-on-primary-container-rgb) / <alpha-value>)",
        secondary: "rgb(var(--pigmento-secondary-rgb) / <alpha-value>)",
        "on-secondary": "rgb(var(--pigmento-on-secondary-rgb) / <alpha-value>)",
        tertiary: "rgb(var(--pigmento-tertiary-rgb) / <alpha-value>)",
        "on-tertiary": "rgb(var(--pigmento-on-tertiary-rgb) / <alpha-value>)",
        outline: "rgb(var(--pigmento-outline-rgb) / <alpha-value>)",
        "outline-variant": "rgb(var(--pigmento-outline-variant-rgb) / <alpha-value>)",
        error: "rgb(var(--pigmento-error-rgb) / <alpha-value>)",
        success: "rgb(var(--nui-success-rgb) / <alpha-value>)",
      },
      borderRadius: {
        nui: "var(--nui-radius)",
        "nui-btn": "var(--nui-radius-btn)",
        "nui-media": "var(--nui-radius-media)",
      },
      fontFamily: {
        display: ["var(--nui-font-display)", '"Fraunces"', "Georgia", "serif"],
        sans: ["var(--nui-font-sans)", '"Inter"', "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--nui-font-mono)", '"JetBrains Mono"', "ui-monospace", "monospace"],
      },
    },
  },
};

export default nostalgiaTailwindPreset;
