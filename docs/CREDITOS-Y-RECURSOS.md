# Atribuciones, Licencias y Recursos Abiertos — Nostalgia v1

**Nostalgia** se distribuye bajo licencia **MIT** (`© 2026 Lott Campuzano`). Su arquitectura se apoya en documentación oficial y proyectos abiertos sin clonar motores redundantes ni copiar activos propietarios.

---

## 1. Documentación oficial y proyectos base

| Proyecto / Referencia | Licencia | Uso en Nostalgia v1 | Enlace oficial |
|---|---|---|---|
| **Tailwind CSS** | MIT | Preset ligero `tailwind.preset.ts` conectado a `--nui-*` y `--pigmento-*` | https://tailwindcss.com/docs |
| **Motion (Framer Motion)** | MIT | Resortes, transiciones y base para *velocity motion blur* (`nostalgia/motion`) | https://motion.dev/ |
| **Liquid Glass (`liquidglass.dev`)** | MIT | Motor refractivo SVG `feDisplacementMap` (`src/liquid-glass.js`) + 24 acabados editables | https://liquidglass.dev/ |
| **Material Design 3 / Material You Expressive** | Apache-2.0 / Guía oficial | Roles tonales claro/oscuro reactivos absorbidos en **Pigmento** | https://m3.material.io/ |
| **Radix Colors** | MIT | Referencia de escala funcional de 12 pasos claro/oscuro en **Pigmento** | https://www.radix-ui.com/colors |
| **Adobe Leonardo** | Apache-2.0 | Generación de color orientada a metas de contraste WCAG/APCA | https://leonardocolor.io/ |
| **OKLCH / OKLab** | MIT / Dominio público | Espacio perceptual y recorte a gamut sRGB en **Pigmento** | https://oklch.com/ |
| **Fontjoy · Typescale · Typewolf** | Referencias web / MIT | Heurísticas de afinidad, escalas fluidas y curación libre de `Helvetica` en **Serifa** | https://fontjoy.com/ · https://typescale.com/ · https://www.typewolf.com/ |
| **The Component Gallery** | MIT | Taxonomía y accesibilidad de los 13 componentes compartidos | https://component.gallery/ |

---

## 2. Recursos PBR y texturas CC0 recomendadas (`materialSurface`)

Las superficies de `materialSurface` aceptan mapas WebP/AVIF externos convertidos desde colecciones **CC0 1.0 (Dominio Público)** sin atribución obligatoria pero reconocidas expresamente:

- **Poly Haven:** https://polyhaven.com/textures (CC0 1.0 — concreto, estuco, ladrillo, madera)
- **ambientCG:** https://ambientcg.com/ (CC0 1.0 — papel, mármol, yeso, superficies minerales)
- **TextureCan:** https://www.texturecan.com/ (CC0 1.0 — vidrio arquitectónico, grano, acabados urbanos)
