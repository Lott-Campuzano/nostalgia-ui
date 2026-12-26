<div align="center">

# Nostalgia (`v1.0`)

**Write once, stop writing media queries at 2am.**  
A React & CSS design system whose components and optical effects adapt to container size, density, radius, and device capability on their own.

[![Live Site](https://img.shields.io/badge/Live%20Site-GitHub%20Pages-0ea5e9?style=flat-square&logo=githubpages&logoColor=white)](https://lott-campuzano.github.io/nostalgia-ui/)
[![Playground](https://img.shields.io/badge/Try%20It-Playground-7c3aed?style=flat-square)](https://lott-campuzano.github.io/nostalgia-ui/playground/)
[![TypeScript](https://img.shields.io/badge/TypeScript-React%20%2B%20CSS-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Contrast](https://img.shields.io/badge/Contrast-WCAG%20AA%20%2B%20APCA-16a34a?style=flat-square)](docs/accessibility-and-aria.md)
[![License](https://img.shields.io/badge/License-MIT-22c55e?style=flat-square)](LICENSE)

[Site](https://lott-campuzano.github.io/nostalgia-ui/) · [Playground](https://lott-campuzano.github.io/nostalgia-ui/playground/) · [13 Components](https://lott-campuzano.github.io/nostalgia-ui/componentes/) · [Demos](https://lott-campuzano.github.io/nostalgia-ui/demos/) · [Docs](https://lott-campuzano.github.io/nostalgia-ui/documentacion/)

**English** · [Español](docs/README.es.md)

</div>

---

## Why this exists

Most UI libraries hand you a pile of components and leave you fighting breakpoints, muddy dark modes, and blurry `backdrop-filter` hacks that break in half the browsers anyway. **Nostalgia** handles container adaptation, OKLCH color math (checked against both WCAG 2.1 AA and APCA so text stays readable), typography pairing, 24 Liquid Glass finishes, and lens Bokeh without making you babysit every viewport by hand.

## Install

Grab it through [Wrench](https://github.com/Lott-Campuzano/wrench):

```bash
wrench install nostalgia --stack react
```

Just want plain HTML/CSS/JS? Pull in the tokens, `data-font-preset`, and base styles without dragging React along:

```css
@import "nostalgia/css";
```

## What you get in v1

| Export | What's inside |
| --- | --- |
| `nostalgia` | The core: Pigmento, Serifa, Liquid Glass (24 finishes), Bokeh, optical helpers (`bakedLight`, `materialSurface`, `particleSheet`), and a `motion` wrapper |
| `nostalgia/react` | `NostalgiaProvider`, **13 shared components**, and **8 studio components** |
| `nostalgia/css` | `--nui-*` / `--pigmento-*` tokens, container-driven layout, `data-font-preset`, and base classes |
| `nostalgia/pigmento` | Material You Expressive in OKLCH. Feed it 1 to 5 accents, get light/dark modes, 12 steps, and automatic WCAG AA + APCA checks |
| `nostalgia/serifa` | Pick 1 seed font and let the compatibility graph sort out the rest (max 3 families, strictly zero Helvetica) |
| `nostalgia/bokeh` | Lens focus and defocus layer (depth, aperture, tilt-shift, cursor focus, aperture discs; no motion blur) |
| `nostalgia/glass` | Liquid Glass (`liquidglass.dev`) plus an editable catalog of **24 optical finishes** with opt-in refraction and CSS fallbacks |
| `nostalgia/helpers` | `bakedLight`, `materialSurface`, and `particleSheet` |
| `nostalgia/motion` | Springs and velocity motion blur built on [`motion`](https://motion.dev/) |

## The components

- **13 everyday components:** `Navbar`, `PlayerBar`, `SurfaceCard`, `Drawer`, `Modal`, `Media`, `Avatar`, `Embed`, `Button`, `Input`, `Slider`, `Badge`, `List`. All of them accept typed props for Pigmento, Serifa, `motion`, Liquid Glass, Bokeh, optical helpers, and `lowPower` without breaking ARIA.
- **8 studio toys:** `<NostalgiaStage />`, `<PigmentoStudio />`, `<SerifaResolver />`, `<GlassPresetMatrix />`, `<LensRig />`, `<LightRig />`, `<MaterialSwatch />`, `<ParticleLayer />`.

## Deep dives

- [Architecture (`docs/architecture.md`)](./docs/architecture.md)
- [Tokens, Pigmento & Presets (`docs/tokens-and-presets.md`)](./docs/tokens-and-presets.md)
- [Optics & Helpers (`docs/optics-and-helpers.md`)](./docs/optics-and-helpers.md)
- [Accessibility & ARIA (`docs/accessibility-and-aria.md`)](./docs/accessibility-and-aria.md)
- [Credits & Licenses (`docs/CREDITOS-Y-RECURSOS.md`)](./docs/CREDITOS-Y-RECURSOS.md)

## Build & test

```bash
npm run build
npm test
```

## License

MIT © 2026 [Lott Campuzano](https://github.com/Lott-Campuzano)
