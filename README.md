<div align="center">

# Nostalgia (`v1.0`)

**Write once, enjoy anywhere.**  
An adaptive React & CSS design system with OKLCH Pigmento color synthesis, Serifa typography graphs, 24 Liquid Glass optical finishes, and Bokeh lens layers — with zero manual per-view media queries.

[![Live Site](https://img.shields.io/badge/Live%20Site-GitHub%20Pages-0ea5e9?style=flat-square&logo=githubpages&logoColor=white)](https://lott-campuzano.github.io/nostalgia-ui/)
[![Playground](https://img.shields.io/badge/Interactive-Playground-7c3aed?style=flat-square)](https://lott-campuzano.github.io/nostalgia-ui/playground/)
[![TypeScript](https://img.shields.io/badge/TypeScript-React%20%2B%20CSS-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Accessibility](https://img.shields.io/badge/Contrast-WCAG%20AA%20%2B%20APCA-16a34a?style=flat-square)](docs/accessibility-and-aria.md)
[![License](https://img.shields.io/badge/License-MIT-22c55e?style=flat-square)](LICENSE)

[Official Site](https://lott-campuzano.github.io/nostalgia-ui/) · [Playground](https://lott-campuzano.github.io/nostalgia-ui/playground/) · [13 Components](https://lott-campuzano.github.io/nostalgia-ui/componentes/) · [Demos](https://lott-campuzano.github.io/nostalgia-ui/demos/) · [Docs](https://lott-campuzano.github.io/nostalgia-ui/documentacion/)

**English** · [Español](docs/README.es.md)

</div>

---

## Overview

**Nostalgia** (the v1 evolution of `nostalgia-ui`) is a design system and component library for **React** and **vanilla HTML/CSS** whose components and optical/physical effects adapt automatically to container size, density, corner radius, translucency, and device capability — without writing manual media queries per screen.

## Quick Install

Install via [Wrench](https://github.com/Lott-Campuzano/wrench):

```bash
wrench install nostalgia --stack react
```

For vanilla HTML/CSS/JS, import only design tokens, `data-font-preset`, and base utility classes with zero duplicated logic:

```css
@import "nostalgia/css";
```

---

## Clean v1 Exports

| Export | Contents |
| --- | --- |
| `nostalgia` | Framework-agnostic core: Pigmento, Serifa, Liquid Glass (24 finishes), Bokeh, optical helpers (`bakedLight`, `materialSurface`, `particleSheet`), and `motion` wrapper |
| `nostalgia/react` | `NostalgiaProvider`, **13 shared components** with full optical/motion capabilities, and **8 studio components** |
| `nostalgia/css` | `--nui-*` / `--pigmento-*` design tokens, media-query-free adaptation, `data-font-preset`, and base classes |
| `nostalgia/pigmento` | Material You Expressive in OKLCH: 1–5 seed accents → reactive light/dark modes, 12 tonal steps, 5 accents, and dual WCAG 2.1 AA + APCA contrast auditing |
| `nostalgia/serifa` | Typography compatibility graph generated from 1 seed font (max 3 families, zero Helvetica) + neutral `data-font-preset` |
| `nostalgia/bokeh` | Optical lens focus/defocus layer (depth, aperture, tilt-shift, backdrop, cursor focus, aperture discs; no motion blur) |
| `nostalgia/glass` | Liquid Glass (`liquidglass.dev`) + editable catalog of **24 optical finishes** with opt-in refraction and CSS fallbacks |
| `nostalgia/helpers` | `bakedLight`, `materialSurface`, and `particleSheet` |
| `nostalgia/motion` | Springs and velocity motion blur built on [`motion`](https://motion.dev/) |

---

## Component Suite

- **13 Shared Components:** `Navbar`, `PlayerBar`, `SurfaceCard`, `Drawer`, `Modal`, `Media`, `Avatar`, `Embed`, `Button`, `Input`, `Slider`, `Badge`, `List` — all accept typed props for Pigmento, Serifa, `motion`, Liquid Glass, Bokeh, `bakedLight`, `materialSurface`, `particleSheet`, and `lowPower` with intact ARIA contracts.
- **8 Studio Components:** `<NostalgiaStage />`, `<PigmentoStudio />`, `<SerifaResolver />`, `<GlassPresetMatrix />`, `<LensRig />`, `<LightRig />`, `<MaterialSwatch />`, `<ParticleLayer />`.

---

## Technical Documentation

- [Architecture (`docs/architecture.md`)](./docs/architecture.md)
- [Tokens, Pigmento & Presets (`docs/tokens-and-presets.md`)](./docs/tokens-and-presets.md)
- [Optics & Helpers (`docs/optics-and-helpers.md`)](./docs/optics-and-helpers.md)
- [Accessibility & ARIA (`docs/accessibility-and-aria.md`)](./docs/accessibility-and-aria.md)
- [Credits & Attributions (`docs/CREDITOS-Y-RECURSOS.md`)](./docs/CREDITOS-Y-RECURSOS.md)

---

## Build & Test

```bash
npm run build
npm test
```

## License

© 2026 [Lott Campuzano](https://github.com/Lott-Campuzano) — Released under the **MIT** License.
