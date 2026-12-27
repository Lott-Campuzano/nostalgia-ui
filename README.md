<p align="center"><img src="site/assets/icon.svg" width="88" height="88" alt="Nostalgia UI" /></p>

# Nostalgia (`v1.0`)

[English](#english) · [Español](#español) · [Live Site](https://lott-campuzano.github.io/nostalgia-ui/)

---

<a id="english"></a>

## English

**Write once, enjoy anywhere.**

Official site: [lott-campuzano.github.io/nostalgia-ui](https://lott-campuzano.github.io/nostalgia-ui/) · [Playground](https://lott-campuzano.github.io/nostalgia-ui/playground/) · [13 Components](https://lott-campuzano.github.io/nostalgia-ui/componentes/) · [Demos](https://lott-campuzano.github.io/nostalgia-ui/demos/) · [Docs](https://lott-campuzano.github.io/nostalgia-ui/documentacion/)

**Nostalgia** (the evolution of `nostalgia-ui` under `Lott-Campuzano/nostalgia-ui`) is a design system and **React** component library whose components and optical/physical effects adapt automatically to container size, density, corner radius, translucency, and display capabilities—without writing manual media queries for every view.

### Quick install

```bash
wrench install nostalgia --stack react
```

For plain HTML/CSS/JS, import just the tokens, `data-font-preset`, and base classes with zero duplicated logic:

```css
@import "nostalgia/css";
```

### Clean v1 exports

| Export | Contents |
| --- | --- |
| `nostalgia` | Framework-agnostic core: Pigmento, Serifa, Liquid Glass (24 finishes), Bokeh, helpers (`bakedLight`, `materialSurface`, `particleSheet`), and `motion` wrapper |
| `nostalgia/react` | `NostalgiaProvider`, all **13 shared components** with full capabilities, and the **8 proprietary studio components** |
| `nostalgia/css` | `--nui-*` / `--pigmento-*` tokens, media-query-free adaptation, `data-font-preset`, and base classes |
| `nostalgia/pigmento` | Material You Expressive in OKLCH: 1..5 accents → reactive light/dark modes, 12 steps, 5 accents, and WCAG 2.1 AA + APCA contrast auditing |
| `nostalgia/serifa` | Compatibility graph from 1 seed font (max 3 families, zero Helvetica) and neutral `data-font-preset` |
| `nostalgia/bokeh` | Lens focus and blur layer (depth, aperture, *tilt-shift*, background, cursor focus, aperture discs; no *motion blur*) |
| `nostalgia/glass` | Liquid Glass (`liquidglass.dev`) + editable catalog of **24 finishes** with opt-in and CSS fallback |
| `nostalgia/helpers` | `bakedLight`, `materialSurface`, and `particleSheet` |
| `nostalgia/motion` | Springs and *velocity motion blur* built on [`motion`](https://motion.dev/) |

### The 13 shared components and 8 studio components

- **13 shared:** `Navbar`, `PlayerBar`, `SurfaceCard`, `Drawer`, `Modal`, `Media`, `Avatar`, `Embed`, `Button`, `Input`, `Slider`, `Badge`, `List` — all accept typed props for Pigmento, Serifa, `motion`, Liquid Glass, Bokeh, `bakedLight`, `materialSurface`, `particleSheet`, and `lowPower` with ARIA contracts intact.
- **8 studio:** `<NostalgiaStage />`, `<PigmentoStudio />`, `<SerifaResolver />`, `<GlassPresetMatrix />`, `<LensRig />`, `<LightRig />`, `<MaterialSwatch />`, `<ParticleLayer />`.

### Technical docs

- [Architecture (`docs/architecture.md`)](./docs/architecture.md)
- [Tokens, Pigmento & Presets (`docs/tokens-and-presets.md`)](./docs/tokens-and-presets.md)
- [Optics & Helpers (`docs/optics-and-helpers.md`)](./docs/optics-and-helpers.md)
- [Accessibility & ARIA (`docs/accessibility-and-aria.md`)](./docs/accessibility-and-aria.md)
- [Attributions & Licenses (`docs/CREDITOS-Y-RECURSOS.md`)](./docs/CREDITOS-Y-RECURSOS.md)

### Build & test

```bash
npm run build
npm test
```

### Documentation & Help

- **Full manual (Getting Started → Troubleshooting):** [`docs/DOCUMENTACION.md`](docs/DOCUMENTACION.md)
- **Interactive Help page:** <https://lott-campuzano.github.io/nostalgia-ui/ayuda/>
- **Contact (only official channels):**
  - Open a GitHub Issue: <https://github.com/Lott-Campuzano/nostalgia-ui/issues/new>
  - Email: <mailto:lott-campuzano@proton.me> (`lott-campuzano@proton.me`)

### License

© 2026 Lott Campuzano — Nostalgia · **MIT** License.

---

<a id="español"></a>

## Español

**Escribe una vez, disfruta en cualquier parte.**

Sitio oficial: [lott-campuzano.github.io/nostalgia-ui](https://lott-campuzano.github.io/nostalgia-ui/) · [Playground](https://lott-campuzano.github.io/nostalgia-ui/playground/) · [13 Componentes](https://lott-campuzano.github.io/nostalgia-ui/componentes/) · [Demos](https://lott-campuzano.github.io/nostalgia-ui/demos/) · [Documentación](https://lott-campuzano.github.io/nostalgia-ui/documentacion/)

**Nostalgia** (evolución de `nostalgia-ui` sobre `Lott-Campuzano/nostalgia-ui`) es un sistema de diseño y librería de componentes para **React** cuyos componentes y efectos ópticos o físicos se adaptan solos al contenedor, la densidad, el redondeo, la transparencia y la capacidad de cada pantalla sin escribir media queries manuales por vista.

### Instalación rápida

```bash
wrench install nostalgia --stack react
```

Para HTML/CSS/JS puro, importa solo tokens, `data-font-preset` y clases base sin duplicar lógica:

```css
@import "nostalgia/css";
```

### Exports limpios de v1

| Export | Contenido |
|---|---|
| `nostalgia` | Núcleo agnóstico: Pigmento, Serifa, Liquid Glass (24 acabados), Bokeh, helpers (`bakedLight`, `materialSurface`, `particleSheet`) y `motion` wrapper |
| `nostalgia/react` | `NostalgiaProvider`, los **13 componentes compartidos** con todas las capacidades y los **8 componentes propietarios** de estudio |
| `nostalgia/css` | Tokens `--nui-*` / `--pigmento-*`, adaptación sin media queries, `data-font-preset` y clases base |
| `nostalgia/pigmento` | Material You Expressive en OKLCH: 1..5 acentos → modos claro/oscuro reactivos, 12 pasos, 5 acentos y auditoría WCAG 2.1 AA + APCA |
| `nostalgia/serifa` | Grafo de compatibilidad desde 1 fuente semilla (máx. 3 familias, cero Helvetica) y `data-font-preset` neutro |
| `nostalgia/bokeh` | Capa de enfoque y desenfoque de lente (profundidad, apertura, *tilt-shift*, fondo, foco por cursor, discos de apertura; sin *motion blur*) |
| `nostalgia/glass` | Liquid Glass (`liquidglass.dev`) + catálogo editable de **24 acabados** con *opt-in* y *fallback* CSS |
| `nostalgia/helpers` | `bakedLight`, `materialSurface` y `particleSheet` |
| `nostalgia/motion` | Resortes y *velocity motion blur* sobre [`motion`](https://motion.dev/) |

### Los 13 componentes compartidos y 8 componentes de estudio

- **13 compartidos:** `Navbar`, `PlayerBar`, `SurfaceCard`, `Drawer`, `Modal`, `Media`, `Avatar`, `Embed`, `Button`, `Input`, `Slider`, `Badge`, `List` — todos aceptan props tipadas de Pigmento, Serifa, `motion`, Liquid Glass, Bokeh, `bakedLight`, `materialSurface`, `particleSheet` y `lowPower` con contratos ARIA intactos.
- **8 de estudio:** `<NostalgiaStage />`, `<PigmentoStudio />`, `<SerifaResolver />`, `<GlassPresetMatrix />`, `<LensRig />`, `<LightRig />`, `<MaterialSwatch />`, `<ParticleLayer />`.

### Documentación técnica

- [Arquitectura (`docs/architecture.md`)](./docs/architecture.md)
- [Tokens, Pigmento y Presets (`docs/tokens-and-presets.md`)](./docs/tokens-and-presets.md)
- [Óptica y Helpers (`docs/optics-and-helpers.md`)](./docs/optics-and-helpers.md)
- [Accesibilidad y ARIA (`docs/accessibility-and-aria.md`)](./docs/accessibility-and-aria.md)
- [Atribuciones y licencias (`docs/CREDITOS-Y-RECURSOS.md`)](./docs/CREDITOS-Y-RECURSOS.md)

### Build y pruebas

```bash
npm run build
npm test
```

### Documentación y Ayuda

- **Manual completo (Getting Started → Problemas y soluciones):** [`docs/DOCUMENTACION.md`](docs/DOCUMENTACION.md)
- **Página de ayuda interactiva:** <https://lott-campuzano.github.io/nostalgia-ui/ayuda/>
- **Contacto (únicos medios oficiales):**
  - Abrir un Issue en GitHub: <https://github.com/Lott-Campuzano/nostalgia-ui/issues/new>
  - Correo electrónico: <mailto:lott-campuzano@proton.me> (`lott-campuzano@proton.me`)

### Licencia

© 2026 Lott Campuzano — Nostalgia · Licencia **MIT**.
