# Arquitectura de Nostalgia v1

**Nostalgia** es un sistema de diseño y librería de componentes para **React** (con un canal ligero de tokens y estilos en **Nostalgia CSS** para HTML/CSS/JS puro). Su premisa central es **"escribe una vez, disfruta en cualquier parte"**: los componentes y sus capas ópticas o físicas se adaptan solos al contenedor, la densidad, el redondeo, la transparencia y la capacidad gráfica de cada dispositivo sin escribir media queries manuales por vista.

---

## 1. Decisión de *wrapper* (sin motores redundantes)

En iteraciones previas el repositorio mantuvo reimplementaciones internas paralelas (**Audaz** como clon de Framer Motion, **Fractal** como motor separado sobre cristal y un compilador propio de Tailwind CSS). En **v1** ese enfoque se retira deliberadamente:

| Dominio | Base oficial / referencia | Rol de Nostalgia v1 |
|---|---|---|
| Utilidades CSS | [Tailwind CSS](https://tailwindcss.com/docs) | Preset delgado (`tailwind.preset.ts`) conectado a `--nui-*` y `--pigmento-*` + canal puro `nostalgia/css`. |
| Animaciones y física | [`motion` (Framer Motion)](https://motion.dev/) | *Wrapper* delgado (`nostalgia/motion`) con resortes calibrados y **motion blur acoplado al vector de velocidad** `(vx, vy)`. **Audaz queda retirado.** |
| Cristal refractivo | [Liquid Glass (`liquidglass.dev`)](https://liquidglass.dev/) | Motor `src/liquid-glass.js` integrado tal cual + catálogo editable de **24 acabados** (`nostalgia/glass`) con activación *opt-in* y *fallback* CSS. **Fractal queda retirado como motor.** |
| Color reactivo | [Material Design 3 / Material You Expressive](https://m3.material.io/styles/color/system/overview) · [Radix Colors](https://www.radix-ui.com/colors) · [Adobe Leonardo](https://leonardocolor.io/) | **Pigmento** (`nostalgia/pigmento`) genera modos claro y oscuro reactivos desde 1 o varios acentos en OKLCH, con escala de 12 pasos, 5 acentos y auditoría WCAG 2.1 AA + APCA. |
| Tipografía | [Typescale](https://typescale.com/) · [Fontjoy](https://fontjoy.com/) | **Serifa** (`nostalgia/serifa`) autocompleta máx. 3 familias desde 1 semilla con grafo de compatibilidad y compensación métrica, exponiendo `data-font-preset` neutro. |
| Enfoque óptico | Óptica de lente | **Bokeh** (`nostalgia/bokeh`) queda dedicado exclusivamente a enfoque y desenfoque de lente (profundidad de campo, apertura, *tilt-shift*, separación de fondo, foco por cursor y discos de apertura), sin *motion blur*. |

---

## 2. Adaptación sin media queries manuales

Los 13 componentes compartidos y las vistas evitan acoplarse a *breakpoints* de dispositivo (`sm:`, `md:`, `lg:`). En su lugar utilizan:

1. **Container queries (`@container`):** cada tarjeta, barra o escenario declara `container-type: inline-size` y reorganiza su densidad, apilamiento y rellenos según el espacio real disponible.
2. **Escalas fluidas con `clamp()`:** radios (`--nui-radius`, `--nui-radius-btn`, `--nui-radius-media`), espaciados (`--nui-space-*`) y tipografía (`--nui-text-*`) escalan de manera continua.
3. **Rejillas intrínsecas:** `grid-template-columns: repeat(auto-fit, minmax(min(100%, 17.5rem), 1fr))` elimina saltos bruscos y desbordamientos horizontales desde 320px hasta pantallas ultra-anchas.
4. **Aislamiento de overlays fijos:** `Modal` y `Drawer` nunca heredan `container-type` en su envoltorio fijo para no crear *containing blocks* que rompan `position: fixed`.

---

## 3. Qué se hornea vs. qué queda *opt-in*

- **Horneado / ligero (siempre disponible a bajo coste):**
  - Tokens `--nui-*` y `--pigmento-*` en claro y oscuro reactivos.
  - `bakedLight(preset, intensity)` en gradientes CSS, sombras multicapa y bordes especulares sin shaders pesados.
  - `materialSurface(kind, opts)` mediante micro-texturas SVG/WebP cacheadas en memoria con *fallback* sólido inmediato.
  - `particleSheet(kind, opts)` en modo *flipbook*/*parallax* CSS pausable.
- **Opt-in (activado solo cuando se solicita y dentro del presupuesto de GPU):**
  - Refracción SVG `feDisplacementMap` de **Liquid Glass** (`createLiquidGlassSurface`).
  - **Bokeh** con seguimiento por cursor (`cursorFollow`).
  - **Motion blur** direccional por velocidad (`motionConfig.motionBlur`).
  - **Canvas 2D ligero** en `particleSheet` solo cuando la escena requiere inercia o interacción física directa.
  - Si alguna escena experimental usa WebGL/Three.js, vive aislada en esa demo y **nunca** entra en el *bundle* base de los 13 componentes.

---

## 4. Desacoplamiento total respecto a aplicaciones consumidoras

Nostalgia v1 es un proyecto completamente independiente y agnóstico de dominio:
- El núcleo **no** incluye presets específicos de emisoras, hardware propietario ni catálogos de marcas de terceros.
- Expone contratos estables (`--nui-*`, `--pigmento-*`, `data-mode`, `data-font-preset`, `data-nostalgia-low-power`) para que cualquier producto construya sus propios presets encima.
- Canal principal: **React** (`wrench install nostalgia --stack react`). Para proyectos sin React, `nostalgia/css` entrega únicamente tokens, `data-font-preset` y clases base sin duplicar lógica de componentes.
