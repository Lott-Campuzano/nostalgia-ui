# Óptica, Movimiento y Helpers Pre-renderizados

Nostalgia separa cada fenómeno visual en una capa pequeña, predecible y apagable para mantener 60 FPS en equipos convencionales y cero sobrecarga en modo **Bajo consumo**.

---

## 1. Bokeh (enfoque y desenfoque de lente)

`nostalgia/bokeh` modela exclusivamente óptica de lente —**sin motion blur**— con 6 modos:

- `profundidad` (plano focal regulado por apertura `f/1.2`–`f/16` y *falloff*).
- `de-lente` (discos de apertura con hojas de diafragma `5..9` y ganancia de altas luces).
- `miniatura` (*tilt-shift* con banda focal ajustable).
- `fondo` (separación ambiental posterior preservando legibilidad en primer plano).
- `selectivo` (foco interactivo por cursor en `requestAnimationFrame`).
- `radial` (caída óptica progresiva hacia la periferia).

---

## 2. Motion y *motion blur* por velocidad

Las transiciones, gestos y resortes usan directamente [`motion`](https://motion.dev/) (`motion/react`). El **motion blur** direccional vive en [`src/motion/index.ts`](../src/motion/index.ts): transforma el vector de velocidad `(vx, vy)` en un filtro SVG `<feGaussianBlur stdDeviation="bx by" />` anisotrópico con umbral mínimo (`thresholdPxPerSec`), tope (`maxBlurPx`) y apagado inmediato bajo `prefers-reduced-motion` o `lowPower`.

---

## 3. Helpers pre-renderizados / *opt-in*

### `bakedLight(preset, intensity, options?)`
Simula sin WebGL:
- **Reflexión / Fresnel** en bordes según ángulo de incidencia.
- **Refracción** y **dispersión cromática** perimetral.
- **Difracción** (estrías direccionales) e **interferencia** de película delgada.
- **Caústicas** proyectadas, **bloom umbralizado** (`bloomThreshold`) y **oclusión ambiental (AO)** en contacto/juntas.

### `materialSurface(kind, { grain, tint, roughness, moisture, lightAngle, jointAo, textureUrl })`
Genera y cachea en memoria texturas *tileables* SVG para `papel`, `grano`, `estuco`, `concreto` (también resoluble por `concrete` y `cuckret`), `marmol`, `yeso`, `ladrillo`, `madera` y `vidrio-arquitectonico`. Admite además mapas PBR **CC0** en WebP/AVIF mediante `textureUrl` con atribución abierta a:
- [Poly Haven](https://polyhaven.com/textures) (CC0 1.0)
- [ambientCG](https://ambientcg.com/) (CC0 1.0)
- [TextureCan](https://www.texturecan.com/) (CC0 1.0)

Cuando `lowPower` o `prefers-reduced-transparency` están activos, degrada al instante a una superficie sólida sin texturas ni filtros.

### `particleSheet(kind, { density, speed, paused, interactive, lowPower })`
Soporta `polvo`, `burbujas`, `nieve` y `polen`:
- Por defecto renderiza un *flipbook*/*parallax* CSS pausable (`animation-play-state: paused`) con coste mínimo.
- Cuando `interactive: true`, monta un Canvas 2D ligero (`mountParticleCanvas`) con inercia e impulsos físicos (`injectImpulse`), pausado automáticamente al ocultar la pestaña (`visibilitychange`), en `lowPower` o con `prefers-reduced-motion`.

---

## 4. Presupuesto de GPU y límites de FPS

`<NostalgiaStage />` monitoriza FPS de forma ligera durante la interacción:
- Si la tasa cae de forma sostenida por debajo de **34 FPS** (3 muestreos consecutivos), activa automáticamente el modo **Bajo consumo / Sin efectos ópticos**.
- Nunca se aplica refracción SVG (`liquid-glass.js`) sobre el documento completo: las superficies filtradas se mantienen acotadas para evitar *tiling* y degradación en WebKit/Safari.
- Cero Three.js o motores 3D en el *bundle* base de los 13 componentes.
