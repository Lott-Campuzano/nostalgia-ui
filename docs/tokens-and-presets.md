# Tokens, Pigmento Reactivo y Presets de Cristal

Nostalgia v1 separa estrictamente los **contratos neutros del núcleo** de los **temas o presets propios de cada producto**.

---

## 1. Pigmento + Material You Expressive (`--pigmento-*` y `--nui-*`)

A partir de uno o varios colores acentuados (`accents: string | string[]`), [`generateMaterialExpressiveTheme`](../engines/pigmento/material-expressive.ts) deriva automáticamente ambos modos (**claro** y **oscuro**) en espacio perceptual **OKLCH**, inspirándose en [Material Design 3 / Material You Expressive](https://m3.material.io/styles/color/system/overview), [Radix Colors](https://www.radix-ui.com/colors) y [Adobe Leonardo](https://leonardocolor.io/):

- **Superficies tonales M3:** `--pigmento-surface`, `--pigmento-surface-dim`, `--pigmento-surface-bright`, `--pigmento-surface-container-lowest` a `--pigmento-surface-container-highest`, `--pigmento-on-surface`, `--pigmento-on-surface-variant`, `--pigmento-outline`, `--pigmento-outline-variant`.
- **Roles semánticos de énfasis:** `--pigmento-primary`, `--pigmento-secondary`, `--pigmento-tertiary`, `--pigmento-error`, más sus respectivos `*Container`, `on*` e `inverse*`.
- **Escala de 12 pasos OKLCH:** `--pigmento-step-1` .. `--pigmento-step-12` sincronizados para claro y oscuro con recorte binario a gamut sRGB.
- **5 acentos complementarios:** `--pigmento-accent-1` .. `--pigmento-accent-5`, armonizados desde 1 semilla o anclados a múltiples semillas introducidas por el usuario.
- **Contrato neutro `--nui-*`:** `--nui-bg`, `--nui-surface`, `--nui-surface-2`, `--nui-surface-3`, `--nui-fg`, `--nui-fg-muted`, `--nui-border`, `--nui-border-strong`, `--nui-accent`, `--nui-on-accent`, `--nui-opacity`, `--nui-radius`, `--nui-radius-btn`, `--nui-radius-media`.

Cada variable cromática emite su tupla `-rgb` (p. ej. `--nui-surface-rgb`) para componer transparencia en CSS o [Tailwind CSS](https://tailwindcss.com/docs).

```ts
import { generateMaterialExpressiveTheme, applyReactivePigmento } from "nostalgia/pigmento";

const theme = generateMaterialExpressiveTheme({
  accents: ["#3b5bdb", "#0b7285"],
  variant: "expressive", // "expressive" | "tonal-spot" | "vibrant" | "neutral" | "fidelity"
  contrast: "standard",  // "standard" | "medium" | "high"
});

applyReactivePigmento(document.documentElement, theme, "dark");
```

---

## 2. Tipografía desacoplada con Serifa (`data-font-preset`)

Serifa recibe **una sola fuente semilla** y resuelve hasta **3 familias máximo** (`display`, `sans`, `mono`, cero `Helvetica`) mediante su grafo de compatibilidad (`x-height`, categoría, ancho y afinidad editorial), emitiendo ajustes métricos (`size-adjust`, `ascent-override`, `descent-override`) y el atributo neutro `data-font-preset`:

```ts
import { applySerifaPreset } from "nostalgia/serifa";

// Preset neutro integrado o cualquier familia semilla
applySerifaPreset(document.documentElement, "Fraunces");
```

---

## 3. Los 24 acabados editables de Liquid Glass

Los 24 acabados viven como catálogo editable en [`src/glass/presets.ts`](../src/glass/presets.ts) sobre [Liquid Glass (`liquidglass.dev`)](https://liquidglass.dev/):

`extra-claro`, `acanalado`, `lluvia-cascada`, `martillado`, `esmerilado`, `laminado-malla`, `lacado`, `tintado`, `arenado`, `escarchado`, `crackelado`, `burbuja`, `piel-de-naranja`, `martele-fino`, `estuco`, `enrejado`, `diacroico`, `espejo-antiguo`, `antirreflejante`, `serigrafiado`, `biselado`, `laminado-tela-papel`, `fundido-molde`, `opalino`.

Cada acabado admite sobreescritura en vivo de `ior`, `blurPx`, `tintHex`, `tintAlpha`, `borderAlpha`, `radiusPx`, `refractionPx`, `chroma` y `specular`, con degradación automática a CSS puro cuando `lowPower` o `prefers-reduced-transparency` están activos.

---

## 4. Cómo mapea sus propios presets un proyecto externo

Una aplicación consumidora mantiene sus presets en su propio repositorio y únicamente alimenta el contrato neutro de Nostalgia:

```ts
import { generateMaterialExpressiveTheme, applyReactivePigmento } from "nostalgia/pigmento";
import { applySerifaPreset } from "nostalgia/serifa";

const MY_APP_THEMES = {
  estudio: { accents: ["#c2410c"], seedFont: "Fraunces", radius: "14px", opacity: 0.94 },
  nocturno: { accents: ["#6366f1", "#14b8a6"], seedFont: "Space Grotesk", radius: "18px", opacity: 0.88 },
} as const;

export function applyMyAppTheme(id: keyof typeof MY_APP_THEMES, mode: "light" | "dark") {
  const cfg = MY_APP_THEMES[id];
  const root = document.documentElement;
  const theme = generateMaterialExpressiveTheme({ accents: cfg.accents, variant: "expressive" });
  applyReactivePigmento(root, theme, mode, { opacity: cfg.opacity });
  applySerifaPreset(root, cfg.seedFont);
  root.style.setProperty("--nui-radius", cfg.radius);
  root.dataset.theme = id;
}
```
