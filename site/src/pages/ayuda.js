/**
 * Nostalgia v1 — Centro de ayuda y solución de problemas (autoservicio).
 * Reutiliza las superficies Liquid Glass, tokens Pigmento y tipografía IBM Plex Sans + Inter.
 */

export function renderAyudaPage(main, prefix) {
  const items = [
    {
      q: "node scripts/build-site.mjs falla por stripTypeScriptTypes",
      a: "El compilador nativo requiere Node.js 22 o superior. Comprueba con <code>node --version</code>, actualiza a Node 22 LTS y vuelve a ejecutar <code>node scripts/build-site.mjs</code>.",
    },
    {
      q: "Serifa rechaza la fuente Helvetica",
      a: "Por regla del selector tipográfico, Helvetica está bloqueada. Usa una semilla admitida como <code>IBM Plex Sans</code>, <code>Inter</code>, <code>Fraunces</code> o <code>Literata Serif</code>.",
    },
    {
      q: "No se perciben Liquid Glass ni Bokeh",
      a: "Comprueba que el botón <strong>Bajo consumo</strong> de la barra superior esté apagado y que tu sistema no tenga activado <code>prefers-reduced-transparency</code>. El fallback CSS conserva legibilidad siempre.",
    },
    {
      q: "El tema o color acento no se guarda al recargar",
      a: "Puede estar bloqueado <code>localStorage</code> (modo privado) o dañada la clave <code>nostalgia_v1_state</code>. Si persiste, ejecuta <code>localStorage.removeItem('nostalgia_v1_state')</code> en consola.",
    },
    {
      q: "Los cambios en site/src/ no aparecen en docs/",
      a: "<code>docs/app/</code> y <code>docs/lib/</code> son artefactos compilados. Después de editar código fuente ejecuta siempre <code>node scripts/build-site.mjs &amp;&amp; npm test</code>.",
    },
    {
      q: "npm test falla en la prueba de independencia",
      a: "El test verifica que el repositorio no contenga términos heredados ajenos. Corrige el archivo que señala la salida y vuelve a correr <code>npm test</code>.",
    },
    {
      q: "Contraste bajo con un acento muy luminoso",
      a: "Activa <code>contrast: 'high'</code> en <code>generateMaterialExpressiveTheme</code> o cambia a la variante <code>Tonal</code> / <code>Mono</code> en el selector superior.",
    },
    {
      q: "El motion blur direccional no se activa",
      a: "Respeta <code>prefers-reduced-motion: reduce</code> y el modo Bajo consumo. Si alguno está activo, el desenfoque de movimiento permanece apagado por accesibilidad.",
    },
  ];

  main.innerHTML = `
    <div class="site-container help-page">
      <section class="nui-glass-shell help-hero">
        <p class="eyebrow">Autoservicio · Nostalgia v1</p>
        <h1 class="help-title">Ayuda y solución de problemas</h1>
        <p class="help-lead">Guía práctica para instalar Nostalgia, compilar el sitio estático, depurar Pigmento, Serifa, Liquid Glass y Bokeh, y contactarnos solo por los canales oficiales.</p>
        <div class="help-pills">
          <a href="#primeros-pasos">Primeros pasos</a>
          <a href="#problemas">Problemas y soluciones</a>
          <a href="#autodiagnostico">Autodiagnóstico</a>
          <a href="#contacto">Contacto oficial</a>
          <a href="${prefix}documentacion/">Documentación web</a>
          <a href="https://github.com/Lott-Campuzano/nostalgia-ui/blob/main/docs/DOCUMENTACION.md" target="_blank" rel="noopener noreferrer">Manual completo ↗</a>
        </div>
      </section>

      <section id="primeros-pasos" class="nui-glass-shell help-card">
        <h2>Primeros pasos (Getting Started)</h2>
        <pre class="help-code"><code>git clone https://github.com/Lott-Campuzano/nostalgia-ui.git
cd nostalgia-ui
node scripts/build-site.mjs
npm test
python3 -m http.server -d docs 4173</code></pre>
      </section>

      <section id="problemas" class="nui-glass-shell help-card">
        <h2>Problemas comunes y soluciones</h2>
        <div class="help-toolbar">
          <label class="sr-only" for="help-filter">Filtrar problemas de Nostalgia</label>
          <input id="help-filter" class="help-search" type="search" placeholder="Filtrar: Node, Helvetica, Glass, Bokeh, localStorage, contraste…" autocomplete="off" />
          <button id="help-clear" class="btn btn-sm" type="button">Limpiar</button>
          <p id="help-count" class="help-count" aria-live="polite">${items.length} soluciones disponibles</p>
        </div>
        <div class="help-list">
          ${items
            .map(
              (item, idx) => `
          <details class="help-item" data-help-item ${idx === 0 ? "open" : ""}>
            <summary>${item.q}</summary>
            <div class="help-item-body"><p>${item.a}</p></div>
          </details>`,
            )
            .join("")}
        </div>
        <p id="help-empty" class="help-empty" hidden>No hay coincidencias con ese filtro. Prueba otra palabra clave o abre un Issue en GitHub.</p>
      </section>

      <section id="autodiagnostico" class="nui-glass-shell help-card">
        <h2>Checklist de autodiagnóstico</h2>
        <ol class="help-checklist">
          <li>Comprueba Node 22+ con <code>node --version</code>.</li>
          <li>Ejecuta <code>node scripts/build-site.mjs</code> tras editar <code>src/</code> o <code>site/</code>.</li>
          <li>Corre <code>npm test</code> y confirma que todas las pruebas pasan.</li>
          <li>Desactiva <strong>Bajo consumo</strong> si estás probando Liquid Glass o Bokeh.</li>
          <li>Reinicia <code>localStorage.removeItem('nostalgia_v1_state')</code> si persiste un estado raro.</li>
        </ol>
      </section>

      <section id="contacto" class="help-contact-grid">
        <article class="nui-glass-shell help-card">
          <h3>Abrir un Issue en GitHub</h3>
          <p>Para errores reproducibles, fallos de contraste o mejoras de componentes. Incluye versión de Node, navegador y salida de <code>npm test</code>.</p>
          <a class="btn btn-primary" href="https://github.com/Lott-Campuzano/nostalgia-ui/issues/new" target="_blank" rel="noopener noreferrer">Abrir Issue ↗</a>
        </article>
        <article class="nui-glass-shell help-card">
          <h3>Escribir por correo</h3>
          <p>Único correo oficial para consultas directas o reportes privados del proyecto.</p>
          <a class="btn" href="mailto:lott-campuzano@proton.me?subject=%5Bnostalgia-ui%5D%20Ayuda">lott-campuzano@proton.me</a>
        </article>
      </section>
    </div>
  `;

  const helpFilter = main.querySelector("#help-filter");
  const helpClear = main.querySelector("#help-clear");
  const helpCount = main.querySelector("#help-count");
  const helpEmpty = main.querySelector("#help-empty");
  const helpItems = Array.from(main.querySelectorAll("[data-help-item]"));

  function update() {
    const q = (helpFilter?.value || "").trim().toLowerCase();
    let visible = 0;
    helpItems.forEach((el) => {
      const ok = !q || el.textContent.toLowerCase().includes(q);
      el.hidden = !ok;
      if (ok) visible += 1;
      if (q && ok) el.open = true;
    });
    if (helpCount) {
      helpCount.textContent =
        visible === 1 ? "1 solución disponible" : `${visible} soluciones disponibles`;
    }
    if (helpEmpty) helpEmpty.hidden = visible > 0;
  }

  helpFilter?.addEventListener("input", update);
  helpClear?.addEventListener("click", () => {
    if (helpFilter) {
      helpFilter.value = "";
      update();
      helpFilter.focus();
    }
  });
}
