# Accesibilidad, Contratos ARIA y Degradación

En Nostalgia v1 la accesibilidad es un requisito de lanzamiento: habilitar Liquid Glass, Bokeh, luz, texturas, partículas o colores reactivos nunca debe romper la lectura, el foco por teclado ni los lectores de pantalla.

---

## 1. Matriz de contratos ARIA de los 13 componentes compartidos

| # | Componente | Rol / Semántica | Teclado y Foco | Reglas clave |
|---|---|---|---|---|
| 01 | `Navbar` | `<header>`, `<nav aria-label>`, `aria-current="page"` | `Tab`, foco visible `2.5px`, enlaces `>= 44px` | `backdrop-filter` se apaga en bajo consumo y transparencia reducida. |
| 02 | `PlayerBar` | `<section aria-label>`, `role="progressbar"` (`aria-valuemin/max/now`), `aria-pressed` | Controles de transporte `>= 44px`, `aria-busy`, `role="alert"` | Portada respeta `--nui-radius-media`. |
| 03 | `SurfaceCard` | `<article>`, `aria-busy`, `role="status"` / `role="alert"` | Hover/foco no dependen solo del color | Capas ópticas siempre `aria-hidden="true"`. |
| 04 | `Drawer` | `role="dialog"`, `aria-modal="true"`, `aria-labelledby` | **Focus trap** (`Tab` / `Shift+Tab`), `Escape` cierra, restaura foco al disparador | Botón cerrar `>= 44px`; nunca atrapado en `container-type`. |
| 05 | `Modal` | `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby` | **Focus trap**, foco inicial automático, `Escape` cierra, restaura foco | Backdrop `aria-hidden="true"`. |
| 06 | `Media` | `<figure>`, `<figcaption>`, `alt` obligatorio | Fallback legible ante error o estado vacío | Respeta `--nui-radius-media`. |
| 07 | `Avatar` | `role="img"`, `aria-label` con estado de presencia | Iniciales de respaldo cuando falta imagen | Indicador de presencia decorativo (`aria-hidden="true"`). |
| 08 | `Embed` | `<iframe>` con `title` obligatorio y `sandbox="allow-scripts allow-popups"` | Rechaza URLs no `http(s):` con `role="alert"` | Nunca combina `allow-scripts` + `allow-same-origin` por defecto. |
| 09 | `Button` | `<button type="button">`, `aria-busy`, `disabled` | `>= 44px × 44px` en todos los tamaños (`sm`, `md`, `lg`) | `motion` respeta `prefers-reduced-motion`. |
| 10 | `Input` | `<label htmlFor>`, `aria-invalid`, `aria-describedby`, `aria-busy` | Altura mínima `44px`, foco visible | Mensaje de error incluye prefijo textual `⚠` (no solo color). |
| 11 | `Slider` | `<input type="range">`, `<label htmlFor>`, `aria-valuetext`, `aria-invalid` | Flechas, `Home`/`End`, `PageUp`/`PageDown`, altura táctil `>= 44px` | Valor numérico en `tabular-nums`. |
| 12 | `Badge` | `<span>` o `role="status"` si `liveStatus={true}` | No interactivo | Estados `error` (`!`) y `success` (`✓`) nunca dependen solo del color. |
| 13 | `List` | `<section aria-label>`, `<ul>`, `aria-current="true"` | Navegación `ArrowUp` / `ArrowDown` entre filas `>= 44px` | Estados `loading` (`role="status"`) y `empty` explícitos. |

---

## 2. Contraste garantizado en Pigmento (WCAG 2.1 AA + APCA)

- **Texto normal:** mínimo `4.5:1` (WCAG AA) y `|Lc| >= 60` (APCA).
- **Texto principal sobre superficie:** mínimo `7.0:1` y `|Lc| >= 75`.
- **Controles UI / bordes significativos:** mínimo `3.2:1` y `|Lc| >= 45`.
- **Nivel alto (`contrast: "high"` / `prefers-contrast: more`):** eleva automáticamente los objetivos a `>= 7.0:1` y `|Lc| >= 75`.

---

## 3. Degradación automática por preferencias del sistema

| Preferencia / Control | Efecto inmediato en Nostalgia |
|---|---|
| `prefers-reduced-motion: reduce` | Desactiva resortes de `motion`, fuerza `motionBlur = 0`, pausa `particleSheet` y desactiva transiciones de tema. |
| `prefers-reduced-transparency: reduce` | Fija `--nui-opacity: 0.99`, apaga `Liquid Glass` y `Bokeh`, cambia `materialSurface` a fondo sólido. |
| `prefers-contrast: more` | Activa el nivel `high` en Pigmento, bordes de `2px` (`--nui-border-strong`), elimina velos ópticos. |
| **Bajo consumo / Sin efectos ópticos** (`data-nostalgia-low-power="true"`) | Toggle manual global disponible en la navegación, Playground, los 13 componentes y las 3 demos: corta filtros SVG, `backdrop-filter`, *motion blur*, luz y partículas al instante. |
