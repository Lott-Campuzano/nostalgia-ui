# Nostalgia (`v1.0`)

**Escribe una vez, disfruta en cualquier parte.**

Sitio oficial: [lott-campuzano.github.io/nostalgia-ui](https://lott-campuzano.github.io/nostalgia-ui/) · [Playground](https://lott-campuzano.github.io/nostalgia-ui/playground/) · [13 Componentes](https://lott-campuzano.github.io/nostalgia-ui/componentes/) · [Demos](https://lott-campuzano.github.io/nostalgia-ui/demos/) · [Documentación](https://lott-campuzano.github.io/nostalgia-ui/documentacion/)

**Nostalgia** (evolución de `nostalgia-ui` sobre `Lott-Campuzano/nostalgia-ui`) es un sistema de diseño y librería de componentes para **React** cuyos componentes y efectos ópticos o físicos se adaptan solos al contenedor, la densidad, el redondeo, la transparencia y la capacidad de cada pantalla sin escribir media queries manuales por vista.

---

## Instalación rápida

```bash
wrench install nostalgia --stack react
```

Para HTML/CSS/JS puro, importa solo tokens, `data-font-preset` y clases base sin duplicar lógica:

```css
@import "nostalgia/css";
```

---

## Exports limpios de v1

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

---

## Los 13 componentes compartidos y 8 componentes de estudio

- **13 compartidos:** `Navbar`, `PlayerBar`, `SurfaceCard`, `Drawer`, `Modal`, `Media`, `Avatar`, `Embed`, `Button`, `Input`, `Slider`, `Badge`, `List` — todos aceptan props tipadas de Pigmento, Serifa, `motion`, Liquid Glass, Bokeh, `bakedLight`, `materialSurface`, `particleSheet` y `lowPower` con contratos ARIA intactos.
- **8 de estudio:** `<NostalgiaStage />`, `<PigmentoStudio />`, `<SerifaResolver />`, `<GlassPresetMatrix />`, `<LensRig />`, `<LightRig />`, `<MaterialSwatch />`, `<ParticleLayer />`.

---

## Documentación técnica

- [Arquitectura (`docs/architecture.md`)](./docs/architecture.md)
- [Tokens, Pigmento y Presets (`docs/tokens-and-presets.md`)](./docs/tokens-and-presets.md)
- [Óptica y Helpers (`docs/optics-and-helpers.md`)](./docs/optics-and-helpers.md)
- [Accesibilidad y ARIA (`docs/accessibility-and-aria.md`)](./docs/accessibility-and-aria.md)
- [Atribuciones y licencias (`docs/CREDITOS-Y-RECURSOS.md`)](./docs/CREDITOS-Y-RECURSOS.md)

---

## Build y pruebas

```bash
npm run build
npm test
```

## Licencia

© 2026 Lott Campuzano — Nostalgia · Licencia **MIT**.
