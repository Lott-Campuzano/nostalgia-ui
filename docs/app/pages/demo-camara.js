/**
 * Nostalgia v1 — /demos/camara (Cámara móvil a pantalla completa).
 * HUD realista con EV, ISO, velocidad de obturación (motion blur de `motion`),
 * apertura f-stop, enfoque, balance de blancos y lentes de Bokeh sobre 3 escenas:
 * Retrato, Auto en movimiento y Calle nocturna con neón y lluvia.
 */

import { computeVelocityMotionBlur, prefersReducedMotion } from "../../lib/src/motion/index.js";
import { BOKEH_MODES, computeEffectiveBokehRadius } from "../../lib/engines/bokeh/index.js";
import { getSiteState, subscribeSiteState, updateSiteState } from "../shell.js";

const SHUTTER_STOPS = [
  { label: "1/4000s", sec: 1 / 4000 },
  { label: "1/1000s", sec: 1 / 1000 },
  { label: "1/250s", sec: 1 / 250 },
  { label: "1/60s", sec: 1 / 60 },
  { label: "1/15s", sec: 1 / 15 },
  { label: "1/4s", sec: 1 / 4 },
];

export function renderDemoCamaraPage(root) {
  const site = getSiteState();
  const cam = {
    scene: "retrato", // "retrato" | "auto" | "lluvia-neon"
    ev: 0,
    iso: 400,
    shutterIdx: 2, // 1/250s
    aperture: 1.8,
    focus: 0.45, // 0 = primer plano, 1 = fondo infinito
    wbKelvin: 5400,
    bokehMode: "de-lente",
    focalX: 0.5,
    focalY: 0.48,
    paused: false,
  };

  root.innerHTML = `
    <section class="camera-shell" aria-label="Demo Cámara móvil a pantalla completa">
      <div class="camera-hud-top">
        <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap">
          <span class="eyebrow">DEMO 01 · CÁMARA MÓVIL</span>
          <div class="chip-grid" role="group" aria-label="Escena de cámara">
            <button type="button" class="chip-btn" data-cam-scene="retrato" aria-pressed="true">Retrato</button>
            <button type="button" class="chip-btn" data-cam-scene="auto" aria-pressed="false">Auto en movimiento</button>
            <button type="button" class="chip-btn" data-cam-scene="lluvia-neon" aria-pressed="false">Calle nocturna + lluvia</button>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap">
          <span id="cam-exif" class="mono" style="font-size:0.76rem;opacity:0.85">f/1.8 · 1/250s · ISO 400 · 5400K</span>
          <button type="button" class="btn btn-sm" id="cam-low-power" aria-pressed="${site.lowPower}">
            ${site.lowPower ? "Reactivar efectos ópticos" : "Bajo consumo / Sin efectos ópticos"}
          </button>
        </div>
      </div>

      <div class="camera-viewport" id="cam-viewport" title="Haz clic o toca para mover el punto focal">
        <canvas id="cam-canvas" class="camera-canvas" width="1280" height="720" role="img" aria-label="Visor de cámara móvil interactivo"></canvas>
        <div id="cam-focus-ring" class="camera-focus-ring" style="left:50%;top:48%" aria-hidden="true"></div>
        <div id="cam-flash" style="position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity 180ms ease" aria-hidden="true"></div>
        <div id="cam-toast" role="status" aria-live="polite" style="position:absolute;left:1rem;bottom:1rem;padding:0.45rem 0.8rem;border-radius:10px;background:rgb(8 12 20 / 0.82);font-family:var(--nui-font-mono);font-size:0.75rem;color:#fff">
          Toca cualquier punto del visor para enfocar · Lente Bokeh: de-lente
        </div>
      </div>

      <div class="camera-hud-bottom">
        <div class="camera-controls-grid">
          <label class="field-label" style="color:#d6deee">
            <span>Exposición EV (<span id="cam-ev-out">0.0</span>)</span>
            <input id="cam-ev" type="range" min="-2.5" max="2.5" step="0.1" value="0" />
          </label>
          <label class="field-label" style="color:#d6deee">
            <span>ISO (<span id="cam-iso-out">400</span>)</span>
            <input id="cam-iso" type="range" min="100" max="12800" step="100" value="400" />
          </label>
          <label class="field-label" style="color:#d6deee">
            <span>Obturación / Motion Blur (<span id="cam-shutter-out">1/250s</span>)</span>
            <input id="cam-shutter" type="range" min="0" max="5" step="1" value="2" />
          </label>
          <label class="field-label" style="color:#d6deee">
            <span>Apertura Bokeh (<span id="cam-ap-out">f/1.8</span>)</span>
            <input id="cam-ap" type="range" min="1.2" max="16" step="0.2" value="1.8" />
          </label>
          <label class="field-label" style="color:#d6deee">
            <span>Distancia enfoque (<span id="cam-focus-out">45%</span>)</span>
            <input id="cam-focus" type="range" min="0" max="100" step="2" value="45" />
          </label>
          <label class="field-label" style="color:#d6deee">
            <span>Balance blancos (<span id="cam-wb-out">5400K</span>)</span>
            <input id="cam-wb" type="range" min="2800" max="7600" step="100" value="5400" />
          </label>
        </div>

        <div class="control-row">
          <div class="chip-grid" role="group" aria-label="Modo de lente Bokeh">
            ${BOKEH_MODES.slice(0, 5)
              .map(
                (m) =>
                  `<button type="button" class="chip-btn" data-cam-bokeh="${m.id}" aria-pressed="${m.id === cam.bokehMode}">${m.label}</button>`,
              )
              .join("")}
          </div>
          <div style="display:flex;gap:0.5rem;align-items:center">
            <button type="button" class="btn btn-sm" id="cam-pause" aria-pressed="false">Pausar escena</button>
            <button type="button" class="btn btn-accent" id="cam-shoot" aria-label="Capturar fotografía">Capturar toma</button>
          </div>
        </div>
      </div>
    </section>
  `;

  const canvas = root.querySelector("#cam-canvas");
  const ctx = canvas.getContext("2d");
  const focusRing = root.querySelector("#cam-focus-ring");
  const toastEl = root.querySelector("#cam-toast");
  const exifEl = root.querySelector("#cam-exif");

  // Buffer fuera de pantalla para grano ISO rápido
  const grainCanvas = document.createElement("canvas");
  grainCanvas.width = 128;
  grainCanvas.height = 128;
  const gCtx = grainCanvas.getContext("2d");

  function refreshGrain() {
    const img = gCtx.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    gCtx.putImageData(img, 0, 0);
  }
  refreshGrain();

  function wbTintRgba(kelvin) {
    // 2800K = cálido ámbar, 5400K = neutro, 7600K = azul frío
    const norm = (kelvin - 5400) / 2600;
    if (norm < 0) return `rgba(255, 168, 72, ${Math.min(0.32, Math.abs(norm) * 0.28).toFixed(3)})`;
    return `rgba(92, 168, 255, ${Math.min(0.32, norm * 0.28).toFixed(3)})`;
  }

  function drawAperturePoly(c, x, y, r, blades, color) {
    c.save();
    c.beginPath();
    for (let i = 0; i < blades; i += 1) {
      const a = (i / blades) * Math.PI * 2 - Math.PI / 2;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.restore();
  }

  let t = 0;
  let rafId = 0;

  function renderFrame() {
    const st = getSiteState();
    const lowPower = st.lowPower;
    const reduced = prefersReducedMotion();
    const w = canvas.width;
    const h = canvas.height;
    const shutter = SHUTTER_STOPS[cam.shutterIdx];

    if (!cam.paused && !reduced) {
      t += 0.016;
    }

    const bgDefocus = computeEffectiveBokehRadius(
      {
        enabled: true,
        mode: cam.bokehMode,
        lowPower,
        radiusPx: 18,
        aperture: cam.aperture,
        focalPlane: cam.focus,
        focalX: cam.focalX,
        focalY: cam.focalY,
        focalBand: 0.36,
        falloff: 1.35,
        bladeCount: 7,
        highlightGain: 0.65,
        cursorFollow: false,
      },
      { reducedMotion: reduced },
    );

    // Desenfoque diferencial: sujeto está cerca de focus=0.35, fondo en focus=0.90
    const subjectBlur = lowPower ? 0 : Math.min(14, Math.abs(cam.focus - 0.35) * bgDefocus * 1.15);
    const backgroundBlur = lowPower ? 0 : Math.min(24, Math.abs(cam.focus - 0.9) * bgDefocus * 1.25);

    // Motion blur real acoplado a velocidad de obturación (vía nostagia/motion)
    const sceneSpeedPx = cam.scene === "auto" ? 950 : cam.scene === "lluvia-neon" ? 640 : 120;
    const shutterGain = Math.min(1.6, shutter.sec * 42);
    const velBlur = computeVelocityMotionBlur(sceneSpeedPx * shutterGain, 0, {
      maxBlurPx: 18,
      sensitivity: 0.018,
      lowPower,
      reducedMotion: reduced,
    });

    const brightness = Math.max(0.35, Math.min(1.9, 1 + cam.ev * 0.28 + Math.log2(cam.iso / 400) * 0.1));

    ctx.save();
    ctx.clearRect(0, 0, w, h);
    ctx.filter = lowPower ? "none" : `brightness(${brightness.toFixed(2)})`;

    if (cam.scene === "retrato") {
      // Fondo golden hour desenfocado
      ctx.save();
      if (!lowPower && backgroundBlur > 0.5) ctx.filter = `brightness(${brightness.toFixed(2)}) blur(${backgroundBlur.toFixed(1)}px)`;
      const sky = ctx.createLinearGradient(0, 0, w, h);
      sky.addColorStop(0, "#1d2742");
      sky.addColorStop(0.5, "#6b3d54");
      sky.addColorStop(1, "#e69454");
      ctx.fillStyle = sky;
      ctx.fillRect(-30, -30, w + 60, h + 60);

      // Luces ambientales que se convierten en discos de apertura Bokeh
      const lights = [
        [0.14, 0.24, 34, "rgba(255, 224, 152, 0.48)"],
        [0.84, 0.2, 42, "rgba(255, 162, 118, 0.42)"],
        [0.76, 0.42, 26, "rgba(255, 236, 179, 0.36)"],
        [0.24, 0.54, 30, "rgba(148, 210, 255, 0.34)"],
        [0.9, 0.62, 38, "rgba(255, 198, 128, 0.38)"],
      ];
      const discScale = Math.max(0.35, (2.6 / cam.aperture) * (lowPower ? 0.4 : 1.15));
      for (const [lx, ly, lr, col] of lights) {
        drawAperturePoly(ctx, lx * w, ly * h, lr * discScale, 7, col);
      }
      ctx.restore();

      // Sujeto en primer plano (busto editorial estilizado con iluminación lateral cálida)
      ctx.save();
      if (!lowPower && subjectBlur > 0.5) ctx.filter = `brightness(${brightness.toFixed(2)}) blur(${subjectBlur.toFixed(1)}px)`;
      const cx = w * 0.5;
      const cy = h * 0.44;
      // Hombros
      const coat = ctx.createLinearGradient(cx - 180, cy + 120, cx + 180, h);
      coat.addColorStop(0, "#1c2233");
      coat.addColorStop(1, "#323c58");
      ctx.fillStyle = coat;
      ctx.beginPath();
      ctx.ellipse(cx, h + 40, 235, 240, 0, Math.PI, 0);
      ctx.fill();
      // Cuello y cabeza
      ctx.fillStyle = "#c98b6b";
      ctx.fillRect(cx - 32, cy + 75, 64, 72);
      const face = ctx.createRadialGradient(cx + 35, cy - 18, 14, cx, cy, 115);
      face.addColorStop(0, "#f5c5a3");
      face.addColorStop(0.65, "#c58564");
      face.addColorStop(1, "#5c392d");
      ctx.fillStyle = face;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 84, 106, 0, 0, Math.PI * 2);
      ctx.fill();
      // Rim light dorado
      ctx.strokeStyle = "rgba(255, 224, 150, 0.72)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 94, -0.8, 0.85);
      ctx.stroke();
      ctx.restore();
    } else if (cam.scene === "auto") {
      // Escena de auto en movimiento con estelas controladas por shutter/motion blur
      ctx.save();
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.56);
      sky.addColorStop(0, "#0f172a");
      sky.addColorStop(1, "#334155");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h * 0.56);

      // Edificios desplazándose con estela proporcional a velBlur
      const scrollX = (t * 280) % 240;
      const trailLen = lowPower ? 0 : velBlur.magnitudePx * 9;
      for (let i = -1; i < 8; i += 1) {
        const bx = i * 240 - scrollX;
        const bh = 160 + ((i * 53) % 130);
        ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
        ctx.fillRect(bx, h * 0.56 - bh, 175 + trailLen * 0.4, bh);
        ctx.fillStyle = "rgba(250, 204, 21, 0.5)";
        ctx.fillRect(bx + 24, h * 0.56 - bh + 28, 36 + trailLen, 10);
      }

      // Asfalto y líneas de velocidad
      ctx.fillStyle = "#111622";
      ctx.fillRect(0, h * 0.56, w, h * 0.44);
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      const dashScroll = (t * 680) % 180;
      for (let i = -1; i < 10; i += 1) {
        ctx.fillRect(i * 180 - dashScroll, h * 0.76, 62 + trailLen * 1.8, 8);
      }
      ctx.restore();

      // Auto deportivo en el plano focal
      ctx.save();
      if (!lowPower && subjectBlur > 0.6) ctx.filter = `brightness(${brightness.toFixed(2)}) blur(${subjectBlur.toFixed(1)}px)`;
      const carX = w * 0.5 + Math.sin(t * 1.4) * 18;
      const carY = h * 0.64;

      // Estela de luces traseras rojas según obturación
      if (trailLen > 2) {
        const tailGrad = ctx.createLinearGradient(carX - 205 - trailLen * 2.2, carY, carX - 185, carY);
        tailGrad.addColorStop(0, "rgba(239, 68, 68, 0)");
        tailGrad.addColorStop(1, "rgba(239, 68, 68, 0.85)");
        ctx.fillStyle = tailGrad;
        ctx.fillRect(carX - 205 - trailLen * 2.2, carY - 22, trailLen * 2.2, 16);
      }

      // Carrocería
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(carX - 210, carY + 18);
      ctx.lineTo(carX - 185, carY - 30);
      ctx.lineTo(carX - 85, carY - 76);
      ctx.lineTo(carX + 65, carY - 76);
      ctx.lineTo(carX + 180, carY - 24);
      ctx.lineTo(carX + 215, carY + 18);
      ctx.closePath();
      ctx.fill();

      // Ventanas
      ctx.fillStyle = "#93c5fd";
      ctx.beginPath();
      ctx.moveTo(carX - 105, carY - 34);
      ctx.lineTo(carX - 65, carY - 64);
      ctx.lineTo(carX + 55, carY - 64);
      ctx.lineTo(carX + 102, carY - 34);
      ctx.closePath();
      ctx.fill();

      // Ruedas girando
      for (const wx of [carX - 120, carX + 122]) {
        ctx.fillStyle = "#090b10";
        ctx.beginPath();
        ctx.arc(wx, carY + 24, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(wx, carY + 24, 20, t * 14, t * 14 + Math.PI * 1.4);
        ctx.stroke();
      }
      // Haz delantero
      const headGrad = ctx.createLinearGradient(carX + 210, carY, carX + 460, carY + 40);
      headGrad.addColorStop(0, "rgba(255, 251, 214, 0.72)");
      headGrad.addColorStop(1, "rgba(255, 251, 214, 0)");
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.moveTo(carX + 210, carY - 8);
      ctx.lineTo(carX + 460, carY - 45);
      ctx.lineTo(carX + 460, carY + 55);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      // Escena 3: Calle nocturna con neón y lluvia
      ctx.save();
      if (!lowPower && backgroundBlur > 0.5) ctx.filter = `brightness(${brightness.toFixed(2)}) blur(${backgroundBlur.toFixed(1)}px)`;
      const night = ctx.createLinearGradient(0, 0, 0, h);
      night.addColorStop(0, "#070b18");
      night.addColorStop(0.55, "#151a34");
      night.addColorStop(1, "#090c14");
      ctx.fillStyle = night;
      ctx.fillRect(-30, -30, w + 60, h + 60);

      // Rótulos de neón magenta y cian + reflejos húmedos
      const neons = [
        [w * 0.2, h * 0.26, 150, 48, "#f43f5e"],
        [w * 0.72, h * 0.22, 180, 52, "#22d3ee"],
        [w * 0.48, h * 0.34, 120, 38, "#a855f7"],
      ];
      for (const [nx, ny, nw, nh, col] of neons) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 5;
        ctx.strokeRect(nx, ny, nw, nh);
        // Reflejo en pavimento mojado
        const refGrad = ctx.createLinearGradient(nx, h * 0.62, nx, h);
        refGrad.addColorStop(0, col + "66");
        refGrad.addColorStop(1, "transparent");
        ctx.fillStyle = refGrad;
        ctx.fillRect(nx - 12, h * 0.62, nw + 24, h * 0.36);
      }

      // Discos Bokeh nocturnos
      const discScale = Math.max(0.35, (2.6 / cam.aperture) * (lowPower ? 0.35 : 1.2));
      for (const [bx, by, col] of [
        [0.14, 0.45, "rgba(244, 63, 94, 0.48)"],
        [0.36, 0.4, "rgba(34, 211, 238, 0.46)"],
        [0.64, 0.44, "rgba(250, 204, 21, 0.44)"],
        [0.86, 0.46, "rgba(168, 85, 247, 0.48)"],
      ]) {
        drawAperturePoly(ctx, bx * w, by * h, 32 * discScale, 8, col);
      }
      ctx.restore();

      // Lluvia cayendo (largo de gota gobernado por la velocidad de obturación)
      const dropLen = lowPower ? 8 : 10 + velBlur.magnitudePx * 3.8;
      ctx.strokeStyle = "rgba(186, 230, 253, 0.42)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      const count = lowPower ? 24 : 95;
      for (let i = 0; i < count; i += 1) {
        const rx = ((i * 97 + t * 140) % (w + 80)) - 40;
        const ry = ((i * 71 + t * 560) % (h + 60)) - 30;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - dropLen * 0.22, ry + dropLen);
      }
      ctx.stroke();
    }

    // Balance de blancos (Kelvin)
    ctx.fillStyle = wbTintRgba(cam.wbKelvin);
    ctx.fillRect(0, 0, w, h);

    // Tilt-shift / selectivo overlay sutil si se selecciona modo miniatura
    if (!lowPower && cam.bokehMode === "miniatura") {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "rgba(0,0,0,0.34)");
      grad.addColorStop(0.32, "rgba(0,0,0,0)");
      grad.addColorStop(0.68, "rgba(0,0,0,0)");
      grad.addColorStop(1, "rgba(0,0,0,0.34)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Grano realista proporcional a ISO
    if (!lowPower && cam.iso > 200) {
      if (!cam.paused && !reduced) refreshGrain();
      const grainAlpha = Math.min(0.24, Math.log2(cam.iso / 200) * 0.042);
      ctx.save();
      ctx.globalAlpha = grainAlpha;
      ctx.globalCompositeOperation = "overlay";
      const pat = ctx.createPattern(grainCanvas, "repeat");
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();
    }

    ctx.restore();

    exifEl.textContent = `f/${cam.aperture.toFixed(1)} · ${shutter.label} · ISO ${cam.iso} · EV ${cam.ev >= 0 ? "+" : ""}${cam.ev.toFixed(1)} · ${cam.wbKelvin}K${
      lowPower ? " · ECO" : ` · blur ${velBlur.magnitudePx}px`
    }`;

    rafId = requestAnimationFrame(renderFrame);
  }

  // Interacciones del HUD
  root.querySelectorAll("[data-cam-scene]").forEach((btn) => {
    btn.addEventListener("click", () => {
      cam.scene = btn.getAttribute("data-cam-scene");
      root.querySelectorAll("[data-cam-scene]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn)),
      );
      toastEl.textContent = `Escena activa: ${btn.textContent} · Toca el visor para enfocar`;
    });
  });

  root.querySelectorAll("[data-cam-bokeh]").forEach((btn) => {
    btn.addEventListener("click", () => {
      cam.bokehMode = btn.getAttribute("data-cam-bokeh");
      root.querySelectorAll("[data-cam-bokeh]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn)),
      );
      toastEl.textContent = `Lente Bokeh: ${btn.textContent}`;
    });
  });

  root.querySelector("#cam-viewport").addEventListener("pointerdown", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    cam.focalX = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
    cam.focalY = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height));
    focusRing.style.left = `${Math.round(cam.focalX * 100)}%`;
    focusRing.style.top = `${Math.round(cam.focalY * 100)}%`;
    // Enfocar centro acerca al sujeto; bordes acercan al fondo
    const distFromCenter = Math.hypot(cam.focalX - 0.5, cam.focalY - 0.48);
    cam.focus = Math.max(0.1, Math.min(0.95, 0.35 + distFromCenter * 1.15));
    root.querySelector("#cam-focus").value = Math.round(cam.focus * 100);
    root.querySelector("#cam-focus-out").textContent = `${Math.round(cam.focus * 100)}%`;
  });

  root.querySelector("#cam-ev").addEventListener("input", (e) => {
    cam.ev = Number(e.target.value);
    root.querySelector("#cam-ev-out").textContent = `${cam.ev >= 0 ? "+" : ""}${cam.ev.toFixed(1)}`;
  });
  root.querySelector("#cam-iso").addEventListener("input", (e) => {
    cam.iso = Number(e.target.value);
    root.querySelector("#cam-iso-out").textContent = cam.iso;
  });
  root.querySelector("#cam-shutter").addEventListener("input", (e) => {
    cam.shutterIdx = Number(e.target.value);
    root.querySelector("#cam-shutter-out").textContent = SHUTTER_STOPS[cam.shutterIdx].label;
  });
  root.querySelector("#cam-ap").addEventListener("input", (e) => {
    cam.aperture = Number(e.target.value);
    root.querySelector("#cam-ap-out").textContent = `f/${cam.aperture.toFixed(1)}`;
  });
  root.querySelector("#cam-focus").addEventListener("input", (e) => {
    cam.focus = Number(e.target.value) / 100;
    root.querySelector("#cam-focus-out").textContent = `${e.target.value}%`;
  });
  root.querySelector("#cam-wb").addEventListener("input", (e) => {
    cam.wbKelvin = Number(e.target.value);
    root.querySelector("#cam-wb-out").textContent = `${cam.wbKelvin}K`;
  });
  root.querySelector("#cam-pause").addEventListener("click", (e) => {
    cam.paused = !cam.paused;
    e.currentTarget.setAttribute("aria-pressed", String(cam.paused));
    e.currentTarget.textContent = cam.paused ? "Reanudar escena" : "Pausar escena";
  });
  root.querySelector("#cam-shoot").addEventListener("click", () => {
    const flash = root.querySelector("#cam-flash");
    if (!getSiteState().lowPower && !prefersReducedMotion()) {
      flash.style.opacity = "0.72";
      setTimeout(() => {
        flash.style.opacity = "0";
      }, 120);
    }
    toastEl.textContent = `Toma capturada · ${exifEl.textContent}`;
  });
  root.querySelector("#cam-low-power").addEventListener("click", () => {
    updateSiteState({ lowPower: !getSiteState().lowPower });
  });

  subscribeSiteState((next) => {
    const btn = root.querySelector("#cam-low-power");
    if (btn) {
      btn.setAttribute("aria-pressed", String(next.lowPower));
      btn.textContent = next.lowPower ? "Reactivar efectos ópticos" : "Bajo consumo / Sin efectos ópticos";
    }
  });

  rafId = requestAnimationFrame(renderFrame);
  window.addEventListener("beforeunload", () => cancelAnimationFrame(rafId));
}
