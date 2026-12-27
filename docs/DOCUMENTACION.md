# Nostalgia v1 — Documentación completa (Getting Started → Problemas y soluciones)

> Manual de autoservicio para instalar **Nostalgia v1**, integrar Pigmento (Material You Expressive), Serifa, Liquid Glass (24 acabados), Bokeh, Motion y los 13 componentes compartidos, compilar el sitio estático y resolver fallos comunes sin soporte externo.

- **Sitio web oficial:** <https://lott-campuzano.github.io/nostalgia-ui/>
- **Página de ayuda interactiva:** <https://lott-campuzano.github.io/nostalgia-ui/ayuda/>
- **Documentación web:** <https://lott-campuzano.github.io/nostalgia-ui/documentacion/>
- **Repositorio:** <https://github.com/Lott-Campuzano/nostalgia-ui>
- **Licencia:** MIT

---

## 1. Descripción y arquitectura

**Nostalgia v1** es un sistema de diseño y componentes para React (con paquete CSS vanilla `packages/nostalgia-css`) que combina adaptación sin media queries, color reactivo **Pigmento**, grafo tipográfico **Serifa**, **24 acabados de Liquid Glass**, óptica **Bokeh**, resortes de movimiento y helpers pre-renderizados (`bakedLight`, `materialSurface`, `particleSheet`).

```text
nostalgia-ui/
├── src/                      # Núcleo TypeScript (glass, helpers, motion, tokens/base.css, liquid-glass.js)
├── engines/
│   ├── pigmento/             # Tema claro/oscuro reactivo Material You Expressive + WCAG/APCA
│   └── bokeh/                # Óptica de lente (apertura f-stop, degradación bajo consumo)
├── selectors/serifa/         # Grafo tipográfico desde 1 semilla (máx. 3 familias, bloquea Helvetica)
├── packages/nostalgia-css/   # Estilos CSS en capas y adaptación sin media queries
├── site/src/                 # Fuente de la web oficial (shell.js, main.js, pages/, site.css)
├── scripts/build-site.mjs    # Compilador TS→JS nativo Node 22+ hacia docs/app/ y docs/lib/
├── tests/v1-core.test.ts     # Pruebas de motores, helpers e independencia
└── docs/                     # Sitio estático generado para GitHub Pages + DOCUMENTACION.md
```

---

## 2. Getting Started (Inicio rápido)

### Requisitos

- **Node.js 22+** (requerido para `stripTypeScriptTypes` en `scripts/build-site.mjs` y `tests/v1-core.test.ts`).
- Navegador moderno con soporte ES Modules, CSS Layers y `backdrop-filter`.

### Compilar el sitio y correr pruebas

```bash
# 1. Clonar el repositorio
git clone https://github.com/Lott-Campuzano/nostalgia-ui.git
cd nostalgia-ui

# 2. Recompilar el núcleo hacia docs/lib/ y generar rutas HTML en docs/
node scripts/build-site.mjs

# 3. Ejecutar la suite completa de pruebas v1
npm test

# 4. Previsualizar docs/ en local
python3 -m http.server -d docs 4173
```

---

## 3. Configuración e integración

- **Pigmento:** pasa una o varias semillas hex (`accents: ["#3b5bdb", "#0b7285"]`), `variant` (`expressive`, `tonal_spot`, `vibrant`, `monochrome`) y `contrast` (`standard`, `high`).
- **Serifa:** `resolveSerifaFromSeed("IBM Plex Sans")` autocompleta hasta 3 familias equilibradas con `size-adjust`.
- **Estado global del sitio:** guardado en `localStorage` bajo la clave `nostalgia_v1_state`.
- **Bajo consumo:** `data-nostalgia-low-power="true"` desactiva partículas, Bokeh y blurs pesados automáticamente.

---

## 4. Problemas comunes y soluciones (sin necesidad de soporte)

### 1. `node scripts/build-site.mjs` falla con `stripTypeScriptTypes is not a function`
- **Causa:** Versión de Node inferior a 22.
- **Solución:** Verifica `node --version`, actualiza a Node 22 LTS o superior y vuelve a ejecutar `node scripts/build-site.mjs`.
- **Verificación:** Se generan `docs/lib/`, `docs/app/` y `docs/ayuda/index.html` sin errores.

### 2. Serifa lanza un error con la palabra `Helvetica`
- **Causa:** Regla intencional del selector tipográfico (`resolveSerifaFromSeed` bloquea `Helvetica` y variantes).
- **Solución:** Usa una semilla permitida como `IBM Plex Sans`, `Inter`, `Fraunces` o `Literata Serif`.
- **Verificación:** `npm test` aprueba la prueba `2. Serifa`.

### 3. Los efectos Liquid Glass o Bokeh no se ven activos
- **Causa:** Modo **Bajo consumo** activado (`lowPower: true`), preferencia del sistema `prefers-reduced-transparency: reduce`, o navegador sin soporte de filtros SVG.
- **Solución:**
  1. Pulsa el botón **Bajo consumo** en la barra superior para dejarlo desactivado.
  2. Revisa la configuración de accesibilidad de tu sistema operativo si tienes transparencia reducida.
  3. El fallback CSS mantiene contraste legible aunque el vidrio esté desactivado.
- **Verificación:** `data-nostalgia-low-power="false"` en `<html>`.

### 4. El modo claro/oscuro o color acento no persiste al recargar
- **Causa:** Navegación privada o `localStorage` bloqueado.
- **Solución:** Permite almacenamiento local para el dominio o reinicia la clave con `localStorage.removeItem("nostalgia_v1_state")` si el JSON quedó corrupto.
- **Verificación:** Al recargar en pestaña normal, tu variante y color acento se mantienen.

### 5. `docs/` muestra cambios antiguos después de editar `site/src/`
- **Causa:** Los archivos en `docs/app/` y `docs/lib/` son artefactos generados por `scripts/build-site.mjs`.
- **Solución:** Edita siempre `site/src/` o `src/` y ejecuta `node scripts/build-site.mjs && npm test`.
- **Verificación:** `docs/ayuda/index.html` y `docs/app/` reflejan tus cambios.

### 6. `npm test` falla en la prueba de independencia (`7. Repositorio independiente`)
- **Causa:** Se introdujo una referencia textual heredada o prohibida dentro de `src/`, `site/`, `docs/` o `README.md`.
- **Solución:** Revisa la línea exacta que reporta el test, elimina el término ajeno y vuelve a correr `npm test`.
- **Verificación:** Salida `16` pruebas aprobadas (o el total vigente) con código `0`.

### 7. Fallo de contraste WCAG/APCA con un color acento muy claro
- **Causa:** Algunas combinaciones extremas requieren modo de contraste alto (`contrast: "high"`).
- **Solución:** Cambia `contrast: "high"` en `generateMaterialExpressiveTheme` o usa la variante `tonal_spot` / `monochrome`.
- **Verificación:** `theme.audit.allPass === true`.

### 8. Las animaciones de velocidad / `velocityMotionBlur` no se activan
- **Causa:** `reducedMotion: true` (preferencia del SO `prefers-reduced-motion: reduce`) o `lowPower: true`.
- **Solución:** Desactiva bajo consumo; si el sistema solicita movimiento reducido, Nostalgia desactiva el motion blur de forma intencional por accesibilidad.

### Checklist de autodiagnóstico (5 pasos)
1. ¿Ejecutas Node 22+?
2. ¿Corriste `node scripts/build-site.mjs` después de editar `site/` o `src/`?
3. ¿Pasa `npm test` completo sin fallos?
4. ¿Está desactivado el modo **Bajo consumo** cuando pruebas vidrio o Bokeh?
5. ¿Limpiaste `localStorage.removeItem("nostalgia_v1_state")` si el estado visual se ve raro?

---

## 5. Contacto oficial (únicos medios)

| Canal | Enlace / Dirección | Qué incluir |
| --- | --- | --- |
| **GitHub Issue** | <https://github.com/Lott-Campuzano/nostalgia-ui/issues/new> | Versión de Node, navegador, resultado de `npm test` y pasos para reproducir |
| **Correo electrónico** | [lott-campuzano@proton.me](mailto:lott-campuzano@proton.me) | Asunto `[nostalgia-ui] ...` y descripción técnica clara |

---

Hecho con <3 por [Lott Campuzano](https://lott-campuzano.vercel.app/)
