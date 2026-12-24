---
name: material-design-3-ui
description: Principios de Google Material Design 3 y Material You Expressive absorbidos nativamente en Pigmento (Nostalgia v1) para derivar modos claro y oscuro reactivos desde uno o varios colores acentuados.
source: https://github.com/skydashnet/material-design-3-ui-skill
category: Core Design & Color Engine
adapted_for: nostalgia
version: 1.0.0
---

# material-design-3-ui (Absorbido en Pigmento · Nostalgia v1)

> **Referencia oficial:** [https://m3.material.io/](https://m3.material.io/) · Skill origen: [`skydashnet/material-design-3-ui-skill`](https://github.com/skydashnet/material-design-3-ui-skill)

## Integración en Nostalgia v1

En **Nostalgia v1**, Material You Expressive no es un preset estático ni un tema fijo: vive dentro del motor **Pigmento** (`engines/pigmento/material-expressive.ts`) para generar de forma reactiva modos **claro** y **oscuro** desde uno o varios colores acentuados (`--pigmento-accent` / semillas múltiples):

1. **Roles semánticos completos:** `primary`, `secondary`, `tertiary`, `error`, sus `*Container` y pares `on*`, más la escalera tonal de superficies (`surface`, `surfaceDim`, `surfaceBright`, `surfaceContainerLowest..Highest`, `onSurface`, `onSurfaceVariant`, `outline`, `outlineVariant`, `inverse*`).
2. **Contención expresiva:** las superficies de lectura mantienen croma neutro-variante contenido mientras el énfasis se concentra en acciones primarias y contenedores seleccionados.
3. **Escala OKLCH de 12 pasos + 5 acentos complementarios:** combinados con validación dual **WCAG 2.1 AA (`>= 4.5:1`)** y **APCA (`|Lc| >= 60` / `>= 75`)**, recorte de gamut sRGB y nivel reforzado automático ante `prefers-contrast: more`.
4. **Adaptación sin media queries y accesibilidad:** objetivos táctiles `>= 44px`, foco visible, estados que nunca dependen solo del color y respeto estricto a `prefers-reduced-motion` y `prefers-reduced-transparency`.
