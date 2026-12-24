/**
 * Nostalgia v1 — Página de Inicio (/).
 * Copywriting directo y humano, sin menciones a aplicaciones externas ni logotipo/icono gráfico.
 */

import { generateMaterialExpressiveTheme } from "../../lib/engines/pigmento/index.js";
import { createLiquidGlassSurface } from "../../lib/src/glass/index.js";
import { applyVelocityMotionBlur } from "../../lib/src/motion/index.js";
import { getSiteState, subscribeSiteState, updateSiteState } from "../shell.js";
import { SHARED_COMPONENTS_CATALOG } from "../components-kit.js";

const FEATURES = [
  {
    num: "01",
    title: "Adaptación sin media queries",
    desc: "Cada componente responde al espacio real de su contenedor con container queries, escalas fluidas clamp(), densidad, redondeo y transparencia automáticos.",
  },
  {
    num: "02",
    title: "Pigmento (Material You Expressive)",
    desc: "Dale uno o varios colores acentuados y genera al instante modos claro y oscuro reactivos, superficies tonales, 12 pasos OKLCH y 5 acentos con garantía WCAG 2.1 AA y APCA.",
  },
  {
    num: "03",
    title: "Serifa",
    desc: "Elige una sola fuente semilla y autocompleta hasta 3 familias (display, interfaz y mono) mediante grafo de compatibilidad, fallbacks seguros y compensación métrica.",
  },
  {
    num: "04",
    title: "Liquid Glass (24 acabados editables)",
    desc: "Refracción real sobre liquidglass.dev con 24 acabados editables en IOR, blur, tinte, borde y radio, siempre opt-in y con fallback CSS automático.",
  },
  {
    num: "05",
    title: "Bokeh",
    desc: "Capa óptica pura de enfoque y desenfoque de lente: profundidad de campo, apertura f-stop, tilt-shift, separación de fondo, foco por cursor y discos de apertura.",
  },
  {
    num: "06",
    title: "Movimiento (motion)",
    desc: "Resortes y transiciones directamente sobre motion (Framer Motion), más motion blur direccional acoplado al vector de velocidad y apagado automático en reduced-motion.",
  },
  {
    num: "07",
    title: "Luz y materiales",
    desc: "Helpers pre-renderizados bakedLight (Fresnel, dispersión, difracción, interferencia, caústicas, bloom y AO) y materialSurface con texturas tileables cacheadas y fallback sólido.",
  },
  {
    num: "08",
    title: "Partículas",
    desc: "particleSheet con capas pausables (polvo, burbujas, nieve, polen) en CSS ligero y Canvas 2D solo cuando haya inercia o interacción física directa.",
  },
];

const HERO_PRESET_SEEDS = [
  { label: "Cobalto", accents: ["#3b5bdb", "#0b7285"] },
  { label: "Terracota", accents: ["#c2410c", "#0f766e"] },
  { label: "Bosque", accents: ["#15803d", "#ca8a04"] },
  { label: "Ciruela", accents: ["#7e22ce", "#e11d48"] },
];

export function renderHomePage(root, prefix) {
  const initialState = getSiteState();
  const initialTheme = generateMaterialExpressiveTheme({
    accents: initialState.accents,
    variant: initialState.variant,
    contrast: initialState.contrast,
  });
  const activePalette = initialState.mode === "dark" ? initialTheme.dark : initialTheme.light;

  root.innerHTML = `
    <section class="section">
      <div class="hero-layout">
        <div>
          <span class="eyebrow">v1.0 · Sistema de componentes para React</span>
          <h1 class="hero-title">Escribe una vez, disfruta en cualquier parte.</h1>
          <p class="hero-lead">
            Color reactivo, tipografía resuelta desde una semilla, movimiento con resortes, cristal refractivo, enfoque de lente, luz, materiales y partículas que se adaptan solos a cada pantalla, sin media queries manuales ni peso extra.
          </p>
          <div class="cta-row">
            <a class="btn btn-accent" href="${prefix}playground/">Probar Playground</a>
            <a class="btn btn-tonal" href="${prefix}componentes/">Ver los 13 componentes</a>
            <a class="btn" href="${prefix}demos/">Explorar demos</a>
          </div>
          <div class="cli-box" role="region" aria-label="Comando de instalación">
            <span>$</span>
            <code>wrench install nostalgia --stack react</code>
            <button type="button" class="btn btn-sm" data-copy-cli>Copiar</button>
          </div>
        </div>

        <div class="stage-backdrop" style="min-height:22rem">
          <div id="hero-live-card" class="nui-adaptive-container nui-surface" style="width:min(100%,24rem);padding:1.25rem;cursor:grab">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem">
              <span class="kicker-sm">Vista reactiva en vivo</span>
              <span class="nui-badge" data-tone="accent" id="hero-audit-pill">WCAG AA · APCA ✓</span>
            </div>
            <h2 style="margin-top:0.65rem;font-size:1.35rem">Toca un acento o arrastra esta tarjeta</h2>
            <p class="muted" style="margin:0.45rem 0 0.85rem;font-size:0.86rem">
              Pigmento regenera claro y oscuro con Material You Expressive; Liquid Glass refracta el borde y motion aplica blur direccional según tu velocidad.
            </p>
            <div class="chip-grid" style="margin-bottom:0.85rem">
              ${HERO_PRESET_SEEDS.map(
                (seed, i) => `
                <button type="button" class="chip-btn" data-hero-seed="${i}" aria-pressed="${
                  seed.accents[0].toLowerCase() === initialState.accents[0].toLowerCase()
                }">
                  <span style="display:inline-block;width:10px;height:10px;border-radius:999px;background:${seed.accents[0]};margin-right:6px"></span>
                  ${seed.label}
                </button>`,
              ).join("")}
            </div>
            <div class="swatch-row-5" id="hero-accents-bar">
              ${activePalette.accents
                .map(
                  (hex) =>
                    `<div class="swatch-chip"><div class="swatch-fill" style="background:${hex};height:1.35rem"></div>${hex}</div>`,
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-divider">
      <span class="kicker-sm">Cómo funciona</span>
      <h2 class="nui-fluid-title" style="margin-top:0.35rem">¿Qué es y cómo funciona?</h2>
      <p class="muted" style="max-width:64ch;margin-top:0.5rem">
        Nostalgia no reinventa motores pesados ni te encierra en presets de otra aplicación. Envuelve bases probadas, añade su capa óptica y semántica, y te entrega tokens neutros más 13 componentes listos para producción.
      </p>
      <div class="flow-grid" role="list" aria-label="Flujo arquitectónico de Nostalgia">
        <div class="flow-step" role="listitem">
          <span class="flow-index">01 · BASES CONOCIDAS</span>
          <h3 style="margin-top:0.4rem;font-size:1.05rem">React, Tailwind, motion y Liquid Glass</h3>
          <p class="muted" style="margin:0.35rem 0 0;font-size:0.86rem">Sin clonar librerías paralelas ni mantener motores redundantes.</p>
        </div>
        <div class="flow-step" role="listitem">
          <span class="flow-index">02 · CAPA NOSTALGIA</span>
          <h3 style="margin-top:0.4rem;font-size:1.05rem">Pigmento, Serifa, Bokeh y Helpers</h3>
          <p class="muted" style="margin:0.35rem 0 0;font-size:0.86rem">Color reactivo Material You Expressive, tipografía desde 1 semilla, óptica de lente, luz, materiales y partículas.</p>
        </div>
        <div class="flow-step" role="listitem">
          <span class="flow-index">03 · TOKENS Y 13 COMPONENTES</span>
          <h3 style="margin-top:0.4rem;font-size:1.05rem">Contratos neutros y accesibles</h3>
          <p class="muted" style="margin:0.35rem 0 0;font-size:0.86rem">Variables --nui-* y --pigmento-*, data-font-preset, 13 componentes con ARIA intacto y modo Bajo consumo.</p>
        </div>
        <div class="flow-step" role="listitem">
          <span class="flow-index">04 · TUS APPS</span>
          <h3 style="margin-top:0.4rem;font-size:1.05rem">Listo para cualquier producto</h3>
          <p class="muted" style="margin:0.35rem 0 0;font-size:0.86rem">Conecta tu propia marca, paleta o presets encima del contrato neutro sin acoplar tu código.</p>
        </div>
      </div>
    </section>

    <section id="funciones" class="section section-divider">
      <span class="kicker-sm">Capacidades integradas</span>
      <h2 class="nui-fluid-title" style="margin-top:0.35rem">Funciones</h2>
      <div class="card-grid">
        ${FEATURES.map(
          (f) => `
          <article class="surface-panel">
            <span class="flow-index">${f.num}</span>
            <h3 style="margin-top:0.35rem;font-size:1.1rem">${f.title}</h3>
            <p class="muted" style="margin:0.45rem 0 0;font-size:0.88rem">${f.desc}</p>
          </article>`,
        ).join("")}
      </div>
    </section>

    <section class="section section-divider">
      <div class="control-row">
        <div>
          <span class="kicker-sm">Núcleo compartido</span>
          <h2 class="nui-fluid-title" style="margin-top:0.3rem">Los 13 componentes</h2>
          <p class="muted" style="margin:0.4rem 0 0;max-width:60ch">
            Todos aceptan Pigmento, Serifa, motion, los 24 acabados de Liquid Glass, Bokeh, luz, materiales, partículas y Bajo consumo sin romper teclado, foco ni lectores de pantalla.
          </p>
        </div>
        <a class="btn btn-tonal" href="${prefix}componentes/">Abrir showcase completo</a>
      </div>
      <div class="card-grid" style="margin-top:1.2rem">
        ${SHARED_COMPONENTS_CATALOG.map(
          (c) => `
          <a href="${prefix}componentes/#${c.id}" class="surface-panel" style="text-decoration:none;color:inherit;display:block">
            <span class="flow-index">${c.num}</span>
            <h3 style="margin-top:0.25rem;font-size:1rem">${c.name}</h3>
            <p class="muted" style="margin:0.35rem 0 0;font-size:0.83rem">${c.summary}</p>
          </a>`,
        ).join("")}
      </div>
    </section>

    <section class="section section-divider">
      <span class="kicker-sm">En acción</span>
      <h2 class="nui-fluid-title" style="margin-top:0.3rem">3 demos interactivas</h2>
      <div class="card-grid-3">
        <article class="surface-panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:1rem">
          <div>
            <span class="flow-index">DEMO 01 · PANTALLA COMPLETA</span>
            <h3 style="margin-top:0.35rem;font-size:1.18rem">Cámara móvil</h3>
            <p class="muted" style="margin:0.45rem 0 0;font-size:0.88rem">
              HUD de cámara realista con EV, ISO, obturación, apertura f-stop, enfoque, balance de blancos, motion blur de motion y lentes de Bokeh sobre retrato, auto en movimiento y calle nocturna con lluvia.
            </p>
          </div>
          <a class="btn btn-accent" href="${prefix}demos/camara/">Abrir Cámara móvil</a>
        </article>
        <article class="surface-panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:1rem">
          <div>
            <span class="flow-index">DEMO 02 · ÓPTICA EN TIEMPO REAL</span>
            <h3 style="margin-top:0.35rem;font-size:1.18rem">Laboratorio óptico (vaso de agua)</h3>
            <p class="muted" style="margin:0.45rem 0 0;font-size:0.88rem">
              Refracción de Snell, Fresnel, dispersión, caústicas, difracción, interferencia, bloom y AO, con popote interactivo que genera burbujas por velocidad y polvo en un haz de ventana.
            </p>
          </div>
          <a class="btn btn-accent" href="${prefix}demos/optica-vaso/">Abrir Laboratorio óptico</a>
        </article>
        <article class="surface-panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:1rem">
          <div>
            <span class="flow-index">DEMO 03 · MATERIALES PBR Y LUZ</span>
            <h3 style="margin-top:0.35rem;font-size:1.18rem">Guía de materiales para arquitectura</h3>
            <p class="muted" style="margin:0.45rem 0 0;font-size:0.88rem">
              Catálogo interactivo de estuco, concreto, mármol, yeso, ladrillo, madera y vidrio arquitectónico con luz rasante/cenital, ángulo de incidencia, humedad, rugosidad, AO y comparador.
            </p>
          </div>
          <a class="btn btn-accent" href="${prefix}demos/arquitectura-acabados/">Abrir Guía de arquitectura</a>
        </article>
      </div>
    </section>

    <section class="section section-divider" style="text-align:center">
      <h2 class="nui-fluid-display">Arma el producto. Deja los detalles en Nostalgia.</h2>
      <p class="muted" style="max-width:52ch;margin:0.75rem auto 1.4rem">
        Explora cada control en el Playground o instala directamente en React. Todo en código abierto bajo licencia MIT.
      </p>
      <div class="cta-row" style="justify-content:center">
        <a class="btn btn-accent" href="${prefix}playground/">Probar Playground</a>
        <a class="btn" href="${prefix}documentacion/">Leer documentación</a>
      </div>
    </section>
  `;

  // Copiar CLI
  const copyBtn = root.querySelector("[data-copy-cli]");
  copyBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("wrench install nostalgia --stack react");
      copyBtn.textContent = "Copiado";
      setTimeout(() => {
        copyBtn.textContent = "Copiar";
      }, 1500);
    } catch {
      copyBtn.textContent = "wrench install nostalgia --stack react";
    }
  });

  // Semillas rápidas del Hero
  root.querySelectorAll("[data-hero-seed]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-hero-seed"));
      const preset = HERO_PRESET_SEEDS[idx];
      if (!preset) return;
      updateSiteState({ accents: [...preset.accents] });
      root.querySelectorAll("[data-hero-seed]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn)),
      );
    });
  });

  // Tarjeta interactiva con Liquid Glass y velocity motion blur en el Hero
  const heroCard = root.querySelector("#hero-live-card");
  let glassHandle = null;
  if (heroCard) {
    glassHandle = createLiquidGlassSurface(heroCard, {
      enabled: true,
      preset: "extra-claro",
      mode: "backdrop",
      lowPower: initialState.lowPower,
    });

    let dragStart = null;
    let lastPos = null;
    heroCard.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      dragStart = { x: e.clientX, y: e.clientY };
      lastPos = { x: e.clientX, y: e.clientY, t: performance.now() };
      heroCard.setPointerCapture?.(e.pointerId);
      heroCard.style.cursor = "grabbing";
    });
    heroCard.addEventListener("pointermove", (e) => {
      if (!dragStart) return;
      const st = getSiteState();
      const dx = Math.max(-42, Math.min(42, e.clientX - dragStart.x));
      const dy = Math.max(-28, Math.min(28, e.clientY - dragStart.y));
      heroCard.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      if (lastPos && !st.lowPower) {
        const dt = Math.max(0.01, (performance.now() - lastPos.t) / 1000);
        applyVelocityMotionBlur(
          heroCard,
          "hero-card-vel",
          (e.clientX - lastPos.x) / dt,
          (e.clientY - lastPos.y) / dt,
          { maxBlurPx: 10, lowPower: st.lowPower },
        );
      }
      lastPos = { x: e.clientX, y: e.clientY, t: performance.now() };
    });
    const release = () => {
      if (!dragStart) return;
      dragStart = null;
      lastPos = null;
      heroCard.style.cursor = "grab";
      heroCard.style.transition = "transform 340ms cubic-bezier(0.22, 1.28, 0.36, 1)";
      heroCard.style.transform = "translate3d(0,0,0)";
      applyVelocityMotionBlur(heroCard, "hero-card-vel", 0, 0, { lowPower: true });
      setTimeout(() => {
        heroCard.style.transition = "";
      }, 360);
    };
    heroCard.addEventListener("pointerup", release);
    heroCard.addEventListener("pointercancel", release);
  }

  subscribeSiteState((nextState, nextTheme) => {
    glassHandle?.update({ lowPower: nextState.lowPower });
    const pal = nextState.mode === "dark" ? nextTheme.dark : nextTheme.light;
    const bar = root.querySelector("#hero-accents-bar");
    if (bar) {
      bar.innerHTML = pal.accents
        .map(
          (hex) =>
            `<div class="swatch-chip"><div class="swatch-fill" style="background:${hex};height:1.35rem"></div>${hex}</div>`,
        )
        .join("");
    }
    const pill = root.querySelector("#hero-audit-pill");
    if (pill) {
      pill.textContent = nextTheme.audit.allPass ? "WCAG AA · APCA ✓" : "Revisar contraste";
    }
  });
}
