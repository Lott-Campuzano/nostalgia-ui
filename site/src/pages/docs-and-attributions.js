/**
 * Nostalgia v1 — Páginas de índice de Demos (/demos), Documentación (/documentacion)
 * con lector UTF-8 integrado de las 4 guías Markdown y Atribuciones (/atribuciones).
 */

import { escapeHtml } from "../shell.js";

export function renderDemosHubPage(root, prefix) {
  root.innerHTML = `
    <section class="section">
      <span class="eyebrow">3 demos interactivas</span>
      <h1 class="nui-fluid-display" style="margin-top:0.55rem">Óptica, movimiento y materiales en vivo</h1>
      <p class="muted" style="max-width:62ch;margin-top:0.65rem">
        Cada escena prueba capacidades concretas de Nostalgia con controles físicos realistas, respeto a preferencias del sistema y botón global de Bajo consumo / Sin efectos ópticos.
      </p>
      <div class="card-grid-3" style="margin-top:1.75rem">
        <article class="surface-panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:1.1rem">
          <div>
            <span class="flow-index">01 · /demos/camara</span>
            <h2 style="margin-top:0.35rem;font-size:1.3rem">Cámara móvil a pantalla completa</h2>
            <p class="muted" style="margin:0.5rem 0 0;font-size:0.9rem">
              HUD fotográfico con EV, ISO, obturación (motion blur de motion), apertura f-stop, enfoque táctil, balance de blancos y Bokeh en 3 escenas: retrato, auto en movimiento y calle nocturna con neón y lluvia.
            </p>
          </div>
          <a class="btn btn-accent" href="${prefix}demos/camara/">Entrar a Cámara móvil</a>
        </article>
        <article class="surface-panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:1.1rem">
          <div>
            <span class="flow-index">02 · /demos/optica-vaso</span>
            <h2 style="margin-top:0.35rem;font-size:1.3rem">Laboratorio óptico (vaso de agua)</h2>
            <p class="muted" style="margin:0.5rem 0 0;font-size:0.9rem">
              Refracción Snell, Fresnel, dispersión/caústicas, difracción, interferencia, bloom y AO, popote arrastrable que suelta burbujas según velocidad e inercia, y partículas de polvo iluminadas por un haz de ventana.
            </p>
          </div>
          <a class="btn btn-accent" href="${prefix}demos/optica-vaso/">Entrar al Laboratorio óptico</a>
        </article>
        <article class="surface-panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:1.1rem">
          <div>
            <span class="flow-index">03 · /demos/arquitectura-acabados</span>
            <h2 style="margin-top:0.35rem;font-size:1.3rem">Guía de materiales para arquitectura</h2>
            <p class="muted" style="margin:0.5rem 0 0;font-size:0.9rem">
              Catálogo interactivo (estuco, concreto/concrete/cuckret, mármol, yeso, ladrillo, madera y vidrio arquitectónico) con luz rasante/cenital, ángulo de incidencia, humedad, rugosidad, AO en juntas y comparador lado a lado.
            </p>
          </div>
          <a class="btn btn-accent" href="${prefix}demos/arquitectura-acabados/">Entrar a Guía de arquitectura</a>
        </article>
      </div>
    </section>
  `;
}

const DOC_GUIDES = [
  {
    id: "architecture",
    file: "architecture.md",
    num: "01 · ARQUITECTURA",
    title: "Wrapper, adaptación sin media queries y capas opt-in",
    summary:
      "Por qué retiramos motores paralelos, qué se hornea en CSS/SVG y cómo funcionan container queries + presupuesto de GPU sin cargar Three.js en el bundle base.",
  },
  {
    id: "tokens",
    file: "tokens-and-presets.md",
    num: "02 · TOKENS Y PRESETS",
    title: "--nui-*, --pigmento-*, Serifa y 24 acabados",
    summary:
      "Generación reactiva claro/oscuro con Material You Expressive desde uno o varios acentos, atributo neutro data-font-preset y mapeo externo de presets por producto.",
  },
  {
    id: "optics",
    file: "optics-and-helpers.md",
    num: "03 · ÓPTICA Y HELPERS",
    title: "Bokeh, bakedLight, materialSurface y particleSheet",
    summary:
      "Separación entre enfoque de lente (Bokeh) y motion blur por velocidad (motion), mapas PBR CC0 convertidos a WebP/AVIF y límites de FPS en NostalgiaStage.",
  },
  {
    id: "aria",
    file: "accessibility-and-aria.md",
    num: "04 · ACCESIBILIDAD Y ARIA",
    title: "Contratos de los 13 componentes y degradación",
    summary:
      "Roles, teclado, focus trap, objetivos táctiles >= 44px, WCAG 2.1 AA + APCA y respuesta automática a prefers-reduced-motion, reduced-transparency y prefers-contrast.",
  },
];

function renderSimpleMarkdown(md) {
  const blocks = md.replace(/\r\n/g, "\n").split(/\n\n+/);
  return blocks
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return "";
      if (trimmed.startsWith("```")) {
        const lines = trimmed.split("\n");
        const code = lines.slice(1, lines[lines.length - 1].startsWith("```") ? -1 : undefined).join("\n");
        return `<pre class="code-block" style="margin:0.75rem 0">${escapeHtml(code)}</pre>`;
      }
      if (trimmed.startsWith("### ")) {
        return `<h4 style="margin:1rem 0 0.35rem;font-size:1rem">${escapeHtml(trimmed.slice(4))}</h4>`;
      }
      if (trimmed.startsWith("## ")) {
        return `<h3 style="margin:1.25rem 0 0.45rem;font-size:1.2rem">${escapeHtml(trimmed.slice(3))}</h3>`;
      }
      if (trimmed.startsWith("# ")) {
        return `<h2 style="margin:0 0 0.55rem;font-size:1.5rem">${escapeHtml(trimmed.slice(2))}</h2>`;
      }
      if (trimmed === "---") {
        return `<hr style="border:0;border-top:1px solid var(--nui-border);margin:1rem 0" />`;
      }
      if (trimmed.startsWith("|")) {
        const rows = trimmed.split("\n").filter((r) => !/^\|\s*[-:]+/.test(r));
        const headCells = rows[0]?.split("|").slice(1, -1).map((c) => c.trim()) ?? [];
        const bodyRows = rows.slice(1).map((r) => r.split("|").slice(1, -1).map((c) => c.trim()));
        return `<div style="overflow-x:auto;margin:0.75rem 0"><table class="audit-table"><thead><tr>${headCells
          .map((c) => `<th>${escapeHtml(c)}</th>`)
          .join("")}</tr></thead><tbody>${bodyRows
          .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table></div>`;
      }
      if (trimmed.startsWith("- ")) {
        const items = trimmed
          .split("\n")
          .filter((l) => l.trim().startsWith("- "))
          .map((l) => `<li style="margin:0.25rem 0">${escapeHtml(l.trim().slice(2))}</li>`)
          .join("");
        return `<ul style="margin:0.5rem 0 0.75rem;padding-left:1.25rem">${items}</ul>`;
      }
      return `<p class="muted" style="margin:0.5rem 0">${escapeHtml(trimmed)}</p>`;
    })
    .join("");
}

export function renderDocumentationPage(root, prefix) {
  root.innerHTML = `
    <section class="section">
      <span class="eyebrow">Documentación v1.0</span>
      <h1 class="nui-fluid-display" style="margin-top:0.5rem">Documentación integrada</h1>
      <p class="muted" style="max-width:64ch;margin-top:0.55rem">
        Nostalgia documenta sus propios contratos y enlaza directamente a las guías oficiales de cada base sin clonar documentación de terceros.
      </p>

      <div class="card-grid" style="margin-top:1.5rem">
        ${DOC_GUIDES.map(
          (g, idx) => `
          <article class="surface-panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:0.85rem">
            <div>
              <span class="flow-index">${g.num}</span>
              <h2 style="margin-top:0.35rem;font-size:1.12rem">${g.title}</h2>
              <p class="muted" style="margin:0.45rem 0 0;font-size:0.88rem">${g.summary}</p>
            </div>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap">
              <button type="button" class="btn btn-sm btn-tonal" data-read-doc="${g.file}" aria-pressed="${idx === 0}">Leer aquí</button>
              <a class="btn btn-sm btn-ghost" href="https://github.com/Lott-Campuzano/nostalgia-ui/blob/main/docs/${g.file}" target="_blank" rel="noreferrer noopener">GitHub (${g.file})</a>
            </div>
          </article>`,
        ).join("")}
      </div>

      <article id="doc-reader" class="surface-panel" style="margin-top:1.5rem" aria-live="polite">
        <p class="muted">Cargando guía…</p>
      </article>

      <section class="control-group" style="margin-top:1.5rem">
        <h2 style="font-size:1.2rem">Inicio rápido en React y CSS puro</h2>
        <pre class="code-block"># Instalación React first-class
wrench install nostalgia --stack react

// Uso en React con Pigmento (Material You Expressive) + Serifa + 13 componentes
import { NostalgiaProvider, SurfaceCard, Button } from "nostalgia/react";
import "nostalgia/css";

export function App() {
  return (
    &lt;NostalgiaProvider initialAccents={["#3b5bdb", "#0b7285"]} initialFontPreset="editorial"&gt;
      &lt;SurfaceCard
        glass="extra-claro"
        bokeh={{ enabled: true, mode: "fondo" }}
        light="studio"
        material="papel"
      &gt;
        &lt;Button variant="accent"&gt;Comenzar&lt;/Button&gt;
      &lt;/SurfaceCard&gt;
    &lt;/NostalgiaProvider&gt;
  );
}</pre>
      </section>

      <section class="control-group" style="margin-top:1.25rem">
        <h2 style="font-size:1.2rem">Documentación oficial de referencias base</h2>
        <div class="chip-grid">
          <a class="btn btn-sm" href="https://tailwindcss.com/docs" target="_blank" rel="noreferrer noopener">Tailwind CSS Docs</a>
          <a class="btn btn-sm" href="https://motion.dev/" target="_blank" rel="noreferrer noopener">Motion (Framer Motion)</a>
          <a class="btn btn-sm" href="https://liquidglass.dev/" target="_blank" rel="noreferrer noopener">Liquid Glass</a>
          <a class="btn btn-sm" href="https://m3.material.io/" target="_blank" rel="noreferrer noopener">Material Design 3 / Expressive</a>
          <a class="btn btn-sm" href="https://www.radix-ui.com/colors" target="_blank" rel="noreferrer noopener">Radix Colors</a>
          <a class="btn btn-sm" href="https://leonardocolor.io/" target="_blank" rel="noreferrer noopener">Adobe Leonardo</a>
        </div>
      </section>
    </section>
  `;

  const reader = root.querySelector("#doc-reader");

  async function loadGuide(filename) {
    try {
      const res = await fetch(`${prefix}${filename}`);
      const text = await res.text();
      reader.innerHTML = renderSimpleMarkdown(text);
    } catch {
      reader.innerHTML = `<p class="muted">No se pudo cargar ${escapeHtml(filename)} localmente.</p>`;
    }
  }

  root.querySelectorAll("[data-read-doc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const file = btn.getAttribute("data-read-doc");
      root.querySelectorAll("[data-read-doc]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn)),
      );
      loadGuide(file);
    });
  });

  loadGuide(DOC_GUIDES[0].file);
}

export function renderAttributionsPage(root) {
  root.innerHTML = `
    <section class="section">
      <span class="eyebrow">Licencia MIT · Código abierto</span>
      <h1 class="nui-fluid-display" style="margin-top:0.5rem">Atribuciones y recursos</h1>
      <p class="muted" style="max-width:64ch;margin-top:0.6rem">
        © 2026 Lott Campuzano — Nostalgia se publica bajo licencia MIT. Reconocemos explícitamente las bases técnicas, guías de color y colecciones CC0 sobre las que se apoya el ecosistema.
      </p>

      <div class="surface-panel" style="margin-top:1.5rem;overflow-x:auto">
        <table class="audit-table">
          <thead>
            <tr>
              <th>Proyecto / Recurso</th>
              <th>Licencia</th>
              <th>Rol en Nostalgia v1</th>
              <th>Enlace oficial</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><strong>Tailwind CSS</strong></td><td class="mono">MIT</td><td>Preset ligero conectado a --nui-* y --pigmento-*</td><td><a href="https://tailwindcss.com/docs" target="_blank" rel="noreferrer noopener">tailwindcss.com</a></td></tr>
            <tr><td><strong>Motion (Framer Motion)</strong></td><td class="mono">MIT</td><td>Resortes, transiciones y base de velocity motion blur</td><td><a href="https://motion.dev/" target="_blank" rel="noreferrer noopener">motion.dev</a></td></tr>
            <tr><td><strong>Liquid Glass</strong></td><td class="mono">MIT</td><td>Motor SVG feDisplacementMap y 24 acabados editables</td><td><a href="https://liquidglass.dev/" target="_blank" rel="noreferrer noopener">liquidglass.dev</a></td></tr>
            <tr><td><strong>Material Design 3 / Expressive</strong></td><td class="mono">Apache-2.0</td><td>Roles tonales claro/oscuro reactivos integrados en Pigmento</td><td><a href="https://m3.material.io/" target="_blank" rel="noreferrer noopener">m3.material.io</a></td></tr>
            <tr><td><strong>Radix Colors &amp; Adobe Leonardo</strong></td><td class="mono">MIT / Apache-2.0</td><td>Escala funcional de 12 pasos y metas WCAG/APCA en OKLCH</td><td><a href="https://www.radix-ui.com/colors" target="_blank" rel="noreferrer noopener">radix-ui.com/colors</a></td></tr>
            <tr><td><strong>Poly Haven</strong></td><td class="mono">CC0 1.0</td><td>Mapas PBR CC0 (concreto, estuco, ladrillo, madera) para materialSurface</td><td><a href="https://polyhaven.com/textures" target="_blank" rel="noreferrer noopener">polyhaven.com</a></td></tr>
            <tr><td><strong>ambientCG</strong></td><td class="mono">CC0 1.0</td><td>Mapas PBR CC0 (papel, mármol, yeso) en formato WebP/AVIF</td><td><a href="https://ambientcg.com/" target="_blank" rel="noreferrer noopener">ambientcg.com</a></td></tr>
            <tr><td><strong>TextureCan</strong></td><td class="mono">CC0 1.0</td><td>Mapas PBR CC0 (vidrio arquitectónico y microgranos)</td><td><a href="https://www.texturecan.com/" target="_blank" rel="noreferrer noopener">texturecan.com</a></td></tr>
          </tbody>
        </table>
      </div>
    </section>
  `;
}
