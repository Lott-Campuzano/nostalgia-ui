/**
 * Nostalgia v1 — Núcleo público agnóstico.
 *
 * Exports limpios:
 * - `nostalgia`          -> Pigmento (Material You Expressive), Serifa, Liquid Glass (24 acabados),
 *                           Bokeh (enfoque/desenfoque óptico), Motion wrapper y helpers pre-renderizados.
 * - `nostalgia/pigmento` -> Escalas OKLCH, Material You Expressive claro/oscuro reactivo y WCAG/APCA.
 * - `nostalgia/serifa`   -> Grafo de compatibilidad desde 1 fuente semilla y `data-font-preset`.
 * - `nostalgia/bokeh`    -> Capa de lente óptica (sin motion blur).
 * - `nostalgia/glass`    -> Liquid Glass (`liquid-glass.js`) + 24 acabados editables.
 * - `nostalgia/helpers`  -> `bakedLight`, `materialSurface`, `particleSheet`.
 * - `nostalgia/motion`   -> Resortes y velocity motion blur sobre `motion`.
 * - `nostalgia/react`    -> 13 componentes compartidos + 8 componentes propietarios de estudio.
 * - `nostalgia/css`      -> Tokens y CSS base para HTML/CSS/JS puro.
 */

export * from "../engines/pigmento/index.ts";
export * from "../selectors/serifa/index.ts";
export * from "../engines/bokeh/index.ts";
export * from "./glass/index.ts";
export * from "./helpers/index.ts";
export * from "./motion/index.ts";
