/**
 * Nostalgia v1 — Script de compilación del núcleo ESM y del sitio web oficial hacia `docs/`.
 *
 * - Compila los módulos TypeScript del núcleo (`engines/`, `selectors/`, `src/`) con
 *   `module.stripTypeScriptTypes()` nativo de Node 22 hacia `docs/lib/` (sin duplicar código).
 * - Copia hojas CSS canónicas y `src/liquid-glass.js` hacia `docs/lib/`.
 * - Copia el código de la app del sitio (`site/src/`) hacia `docs/app/`.
 * - Genera puntos de entrada HTML limpios para cada ruta en `docs/` (compatible con GitHub Pages
 *   en `/nostalgia-ui/` y en `/` local), preservando `docs/*.md` y `docs/.nojekyll`.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stripTypeScriptTypes } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DOCS_DIR = path.join(ROOT, "docs");
const LIB_DIR = path.join(DOCS_DIR, "lib");
const APP_DIR = path.join(DOCS_DIR, "app");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function cleanDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  ensureDir(dir);
}

function compileTsFile(srcAbs, destAbs) {
  const source = fs.readFileSync(srcAbs, "utf8");
  const stripped = stripTypeScriptTypes(source, { mode: "strip" });
  // Reescribe extensiones .ts -> .js en imports/exports relativos para el navegador
  const browserReady = stripped.replace(
    /((?:from|import)\s+["'])([^"']+)\.ts(["'])/g,
    "$1$2.js$3",
  );
  ensureDir(path.dirname(destAbs));
  fs.writeFileSync(destAbs, browserReady, "utf8");
}

function copyTree(srcDir, destDir, transformTs = false) {
  if (!fs.existsSync(srcDir)) return;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyTree(srcPath, destPath, transformTs);
    } else if (transformTs && entry.name.endsWith(".ts")) {
      compileTsFile(srcPath, destPath.replace(/\.ts$/, ".js"));
    } else if (!entry.name.endsWith(".d.ts")) {
      ensureDir(path.dirname(destPath));
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// 1. Compilar núcleo Nostalgia -> docs/lib/
cleanDir(LIB_DIR);
copyTree(path.join(ROOT, "engines", "pigmento"), path.join(LIB_DIR, "engines", "pigmento"), true);
copyTree(path.join(ROOT, "engines", "bokeh"), path.join(LIB_DIR, "engines", "bokeh"), true);
copyTree(path.join(ROOT, "selectors", "serifa"), path.join(LIB_DIR, "selectors", "serifa"), true);
copyTree(path.join(ROOT, "src", "glass"), path.join(LIB_DIR, "src", "glass"), true);
copyTree(path.join(ROOT, "src", "helpers"), path.join(LIB_DIR, "src", "helpers"), true);
copyTree(path.join(ROOT, "src", "motion"), path.join(LIB_DIR, "src", "motion"), true);
compileTsFile(path.join(ROOT, "src", "index.ts"), path.join(LIB_DIR, "src", "index.js"));
fs.copyFileSync(path.join(ROOT, "src", "liquid-glass.js"), path.join(LIB_DIR, "src", "liquid-glass.js"));
ensureDir(path.join(LIB_DIR, "src", "tokens"));
fs.copyFileSync(path.join(ROOT, "src", "tokens", "base.css"), path.join(LIB_DIR, "src", "tokens", "base.css"));
copyTree(path.join(ROOT, "packages", "nostalgia-css", "src"), path.join(LIB_DIR, "css"), false);

// 2. Copiar app del sitio -> docs/app/
cleanDir(APP_DIR);
copyTree(path.join(ROOT, "site", "src"), APP_DIR, false);
copyTree(path.join(ROOT, "site", "assets"), path.join(DOCS_DIR, "assets"), false);

// 3. Generar páginas HTML estáticas limpias por ruta
const ROUTES = [
  {
    out: "index.html",
    depth: 0,
    page: "home",
    title: "Nostalgia v1 — Escribe una vez, disfruta en cualquier parte",
    description:
      "Sistema de componentes para React con adaptación sin media queries, Pigmento (Material You Expressive), Serifa, Liquid Glass (24 acabados), Bokeh, motion, luz, materiales y partículas.",
  },
  {
    out: "playground/index.html",
    depth: 1,
    page: "playground",
    title: "Playground — Nostalgia v1",
    description:
      "Laboratorio en vivo de Pigmento (Material You Expressive claro/oscuro + WCAG/APCA), Serifa, 24 acabados de Liquid Glass, Bokeh, luz, materiales y partículas sobre los 13 componentes.",
  },
  {
    out: "componentes/index.html",
    depth: 1,
    page: "componentes",
    title: "Los 13 Componentes — Nostalgia v1",
    description:
      "Vista individual y comparativa de los 13 componentes compartidos de Nostalgia demostrando todas sus capacidades y contratos ARIA.",
  },
  {
    out: "demos/index.html",
    depth: 1,
    page: "demos",
    title: "Demos interactivas — Nostalgia v1",
    description:
      "Tres páginas demo interactivas: Cámara móvil, Laboratorio óptico del vaso de agua y Guía de materiales para arquitectura.",
  },
  {
    out: "demos/camara/index.html",
    depth: 2,
    page: "demo-camara",
    title: "Demo: Cámara móvil — Nostalgia v1",
    description:
      "Cámara móvil a pantalla completa con EV, ISO, obturación, f-stop, enfoque, balance de blancos, motion blur y lentes de Bokeh en 3 escenas.",
  },
  {
    out: "demos/optica-vaso/index.html",
    depth: 2,
    page: "demo-vaso",
    title: "Demo: Laboratorio óptico (vaso de agua) — Nostalgia v1",
    description:
      "Refracción Snell, Fresnel, dispersión, caústicas, difracción, interferencia, bloom, AO, popote con burbujas por velocidad y polvo en haz de ventana.",
  },
  {
    out: "demos/arquitectura-acabados/index.html",
    depth: 2,
    page: "demo-arquitectura",
    title: "Demo: Guía de materiales para arquitectura — Nostalgia v1",
    description:
      "Catálogo interactivo de estuco, concreto, mármol, yeso, ladrillo, madera y vidrio arquitectónico con luz rasante/cenital, humedad, rugosidad y comparador.",
  },
  {
    out: "documentacion/index.html",
    depth: 1,
    page: "documentacion",
    title: "Documentación — Nostalgia v1",
    description:
      "Arquitectura, tokens --nui-* y --pigmento-*, óptica, helpers pre-renderizados y contratos de accesibilidad ARIA de Nostalgia v1.",
  },
  {
    out: "atribuciones/index.html",
    depth: 1,
    page: "atribuciones",
    title: "Atribuciones y Licencia MIT — Nostalgia v1",
    description:
      "Licencia MIT de Nostalgia v1 y enlaces a proyectos oficiales y librerías PBR CC0.",
  },
  {
    out: "ayuda/index.html",
    depth: 1,
    page: "ayuda",
    title: "Ayuda y solución de problemas — Nostalgia v1",
    description:
      "Centro de ayuda de autoservicio de Nostalgia v1: Getting Started, problemas frecuentes con solución y canales oficiales de contacto.",
  },
  {
    out: "404.html",
    depth: 0,
    page: "home",
    title: "Nostalgia v1",
    description: "Sistema de diseño y componentes para React.",
  },
];

function renderPageHtml(route) {
  const prefix = route.depth === 0 ? "./" : "../".repeat(route.depth);
  return `<!doctype html>
<html lang="es" data-mode="light" data-font-preset="editorial" data-nostalgia-low-power="false">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${route.title}</title>
    <meta name="description" content="${route.description}" />
    <link rel="icon" type="image/svg+xml" href="${prefix}assets/icon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap" />
    <link rel="stylesheet" href="${prefix}lib/src/tokens/base.css" />
    <link rel="stylesheet" href="${prefix}lib/src/glass/fallback.css" />
    <link rel="stylesheet" href="${prefix}lib/engines/bokeh/fallback.css" />
    <link rel="stylesheet" href="${prefix}lib/css/styles/layers.css" />
    <link rel="stylesheet" href="${prefix}lib/css/styles/responsive-auto.css" />
    <link rel="stylesheet" href="${prefix}app/site.css" />
  </head>
  <body data-page="${route.page}" data-root-prefix="${prefix}">
    <a class="skip-link" href="#main-content">Ir al contenido principal</a>
    <div id="app-header"></div>
    <main id="main-content" class="page-main"></main>
    <div id="app-footer"></div>
    <script type="module" src="${prefix}app/main.js"></script>
  </body>
</html>
`;
}

for (const route of ROUTES) {
  const outPath = path.join(DOCS_DIR, route.out);
  ensureDir(path.dirname(outPath));
  fs.writeFileSync(outPath, renderPageHtml(route), "utf8");
}

// Asegurar .nojekyll para GitHub Pages
fs.writeFileSync(path.join(DOCS_DIR, ".nojekyll"), "", "utf8");

console.log(`[nostalgia build] Compilados módulos núcleo -> docs/lib/ y ${ROUTES.length} rutas -> docs/`);
