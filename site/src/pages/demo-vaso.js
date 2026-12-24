/**
 * Nostalgia v1 — /demos/optica-vaso (Laboratorio óptico: vaso de agua).
 * Simula con controles vivos: refracción Snell (IOR), reflexión Fresnel, dispersión/caústicas,
 * difracción, interferencia de película delgada, bloom umbralizado y AO, más un popote
 * arrastrable que genera burbujas dinámicas por velocidad/inercia y polvo en suspensión
 * iluminado al atravesar un haz de luz que entra por la rendija de una ventana.
 */

import { prefersReducedMotion } from "../../lib/src/motion/index.js";
import { getSiteState, subscribeSiteState, updateSiteState } from "../shell.js";

export function renderDemoVasoPage(root) {
  const site = getSiteState();
  const opt = {
    ior: 1.33,
    fresnel: 0.78,
    dispersion: 0.72,
    caustics: 0.85,
    diffraction: 0.55,
    interference: 0.75,
    bloom: 0.65,
    ao: 0.78,
    dustDensity: 0.75,
    paused: false,
  };

  root.innerHTML = `
    <section class="section section-tight">
      <div class="control-row" style="margin-bottom:1.1rem">
        <div>
          <span class="eyebrow">DEMO 02 · LABORATORIO ÓPTICO</span>
          <h1 class="nui-fluid-title" style="margin-top:0.4rem">Vaso de agua, popote y haz de ventana</h1>
          <p class="muted" style="margin:0.3rem 0 0;max-width:64ch">
            Arrastra rápido el popote dentro del vaso para generar burbujas por velocidad e inercia, y ajusta cada fenómeno físico mientras el polvo en suspensión cruza el haz de luz de la ventana.
          </p>
        </div>
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap">
          <button type="button" class="btn btn-tonal btn-sm" id="vaso-stir">Agitar popote</button>
          <button type="button" class="btn btn-sm" id="vaso-pause" aria-pressed="false">Pausar</button>
          <button type="button" class="btn btn-sm" id="vaso-low-power" aria-pressed="${site.lowPower}">
            ${site.lowPower ? "Reactivar efectos ópticos" : "Bajo consumo / Sin efectos ópticos"}
          </button>
        </div>
      </div>

      <div class="studio-split">
        <div style="display:grid;gap:0.85rem">
          <div class="lab-canvas-wrap">
            <canvas id="vaso-canvas" width="960" height="600" style="width:100%;height:100%;display:block;cursor:ew-resize" role="img" aria-label="Escena interactiva de vaso de agua con popote refractado, burbujas y haz de ventana con polvo"></canvas>
          </div>
          <div class="control-row mono muted" style="font-size:0.76rem">
            <span id="vaso-telemetry">Snell n = 1.33 · Velocidad popote: 0 px/s · Burbujas activas: 0</span>
            <span>Arrastra horizontalmente el popote o pulsa «Agitar popote»</span>
          </div>
        </div>

        <div class="control-group">
          <strong>Controles de fenómenos ópticos (Nostalgia)</strong>
          <div class="camera-controls-grid">
            <label class="field-label"><span>Refracción Snell IOR (<span id="v-ior-out">1.33</span>)</span><input id="v-ior" type="range" min="1.0" max="1.7" step="0.01" value="1.33" /></label>
            <label class="field-label"><span>Reflexión / Fresnel (<span id="v-fresnel-out">78</span>%)</span><input id="v-fresnel" type="range" min="0" max="100" value="78" /></label>
            <label class="field-label"><span>Dispersión prismática (<span id="v-disp-out">72</span>%)</span><input id="v-disp" type="range" min="0" max="100" value="72" /></label>
            <label class="field-label"><span>Caústicas en mesa (<span id="v-caus-out">85</span>%)</span><input id="v-caus" type="range" min="0" max="100" value="85" /></label>
            <label class="field-label"><span>Difracción (<span id="v-diff-out">55</span>%)</span><input id="v-diff" type="range" min="0" max="100" value="55" /></label>
            <label class="field-label"><span>Interferencia burbujas (<span id="v-int-out">75</span>%)</span><input id="v-int" type="range" min="0" max="100" value="75" /></label>
            <label class="field-label"><span>Bloom umbralizado (<span id="v-bloom-out">65</span>%)</span><input id="v-bloom" type="range" min="0" max="100" value="65" /></label>
            <label class="field-label"><span>Oclusión ambiental AO (<span id="v-ao-out">78</span>%)</span><input id="v-ao" type="range" min="0" max="100" value="78" /></label>
            <label class="field-label"><span>Polvo en haz de ventana (<span id="v-dust-out">75</span>%)</span><input id="v-dust" type="range" min="0" max="100" value="75" /></label>
          </div>
        </div>
      </div>
    </section>
  `;

  const canvas = root.querySelector("#vaso-canvas");
  const ctx = canvas.getContext("2d");
  const telEl = root.querySelector("#vaso-telemetry");

  // Geometría física del vaso y popote
  const glass = { cx: 520, topY: 195, bottomY: 470, topW: 196, botW: 158, waterY: 258 };
  const straw = { x: 520, vx: 0, targetX: 520, dragging: false };
  const bubbles = [];
  const dust = Array.from({ length: 110 }, (_, i) => ({
    x: (i * 89.3) % 960,
    y: (i * 53.7) % 520,
    vx: 6 + (i % 7) * 2.2,
    vy: -3 + (i % 5) * 1.9,
    r: 1.1 + (i % 4) * 0.55,
    phase: i * 0.73,
  }));

  function spawnBubbles(x, speed) {
    const count = Math.min(10, Math.max(1, Math.floor(speed / 120)));
    for (let i = 0; i < count; i += 1) {
      bubbles.push({
        x: x + (Math.random() - 0.5) * 26,
        y: glass.waterY + 45 + Math.random() * 145,
        vx: (Math.random() - 0.5) * Math.min(90, speed * 0.14),
        vy: -(48 + Math.random() * 75),
        r: 2.2 + Math.random() * 5.8,
        phase: Math.random() * Math.PI * 2,
        life: 1,
      });
    }
    if (bubbles.length > 160) bubbles.splice(0, bubbles.length - 160);
  }

  function pointInBeam(px, py) {
    // Haz de ventana desde (0, 20..120) hacia (780, 460..580)
    const tBeam = px / 780;
    const topEdge = 20 + tBeam * 405;
    const botEdge = 135 + tBeam * 435;
    return py >= topEdge && py <= botEdge && px >= 0 && px <= 860;
  }

  let time = 0;
  let lastTs = 0;

  function draw(ts) {
    const dt = lastTs ? Math.min(0.04, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    const lowPower = getSiteState().lowPower;
    const reduced = prefersReducedMotion();
    const w = canvas.width;
    const h = canvas.height;

    if (!opt.paused && !reduced) {
      time += dt;
      // Física elástica del popote con inercia
      const prevX = straw.x;
      const force = (straw.targetX - straw.x) * 34;
      straw.vx = (straw.vx + force * dt) * 0.84;
      straw.x = Math.max(glass.cx - 64, Math.min(glass.cx + 64, straw.x + straw.vx * dt));
      const instantSpeed = Math.abs(straw.x - prevX) / Math.max(0.008, dt);

      if (!lowPower && instantSpeed > 95) {
        spawnBubbles(straw.x, instantSpeed);
      }

      // Actualizar burbujas
      for (let i = bubbles.length - 1; i >= 0; i -= 1) {
        const b = bubbles[i];
        b.phase += dt * 5;
        b.x += (b.vx + Math.sin(b.phase) * 18) * dt;
        b.vx *= 0.96;
        b.y += b.vy * dt;
        // Limitar dentro del vaso
        const minX = glass.cx - glass.botW * 0.44;
        const maxX = glass.cx + glass.botW * 0.44;
        if (b.x < minX) b.x = minX;
        if (b.x > maxX) b.x = maxX;
        if (b.y <= glass.waterY + 4) {
          bubbles.splice(i, 1);
        }
      }

      // Actualizar polvo en suspensión
      for (const p of dust) {
        p.phase += dt * 1.2;
        p.x += (p.vx + Math.sin(p.phase) * 8) * dt;
        p.y += (p.vy + Math.cos(p.phase * 0.8) * 5) * dt;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = 510;
        if (p.y > 520) p.y = -5;
      }
    }

    ctx.clearRect(0, 0, w, h);

    // 1. Fondo arquitectónico y mesa
    const wall = ctx.createLinearGradient(0, 0, w, h * 0.78);
    wall.addColorStop(0, "#0b101b");
    wall.addColorStop(1, "#182032");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, w, h * 0.78);

    const table = ctx.createLinearGradient(0, h * 0.74, 0, h);
    table.addColorStop(0, "#242834");
    table.addColorStop(1, "#13161f");
    ctx.fillStyle = table;
    ctx.fillRect(0, h * 0.74, w, h * 0.26);

    // Rendija de ventana (izquierda superior)
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(0, 22, 10, 112);

    // 2. Haz volumétrico entrando por la rendija de la ventana
    if (!lowPower) {
      const beam = ctx.createLinearGradient(0, 60, 820, 520);
      beam.addColorStop(0, "rgba(255, 245, 205, 0.28)");
      beam.addColorStop(0.55, "rgba(255, 238, 184, 0.11)");
      beam.addColorStop(1, "rgba(255, 238, 184, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.lineTo(820, 435);
      ctx.lineTo(820, 585);
      ctx.lineTo(0, 135);
      ctx.closePath();
      ctx.fill();
    }

    // 3. Oclusión ambiental (AO) bajo la base del vaso
    if (opt.ao > 0.02) {
      const aoGrad = ctx.createRadialGradient(glass.cx, glass.bottomY + 6, 12, glass.cx, glass.bottomY + 6, glass.botW * 0.72);
      aoGrad.addColorStop(0, `rgba(0, 0, 0, ${(opt.ao * 0.78).toFixed(2)})`);
      aoGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aoGrad;
      ctx.beginPath();
      ctx.ellipse(glass.cx, glass.bottomY + 6, glass.botW * 0.72, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Caústicas proyectadas en la mesa a la derecha del vaso
    if (!lowPower && opt.caustics > 0.02) {
      const cX = glass.cx + 150 + (opt.ior - 1.33) * 75;
      const cY = glass.bottomY + 8;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const cGrad = ctx.createRadialGradient(cX, cY, 4, cX, cY, 125);
      cGrad.addColorStop(0, `rgba(255, 248, 204, ${(opt.caustics * 0.56).toFixed(2)})`);
      cGrad.addColorStop(0.5, `rgba(130, 224, 255, ${(opt.caustics * 0.24).toFixed(2)})`);
      cGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.ellipse(cX, cY, 125, 26, 0, 0, Math.PI * 2);
      ctx.fill();

      // Filamentos de caústicas ondulantes
      ctx.strokeStyle = `rgba(255, 252, 224, ${(opt.caustics * 0.5).toFixed(2)})`;
      ctx.lineWidth = 2;
      for (let k = 0; k < 4; k += 1) {
        ctx.beginPath();
        const wobble = Math.sin(time * 2.1 + k * 1.4) * 8;
        ctx.moveTo(cX - 72 + k * 12, cY + wobble * 0.4);
        ctx.quadraticCurveTo(cX + wobble, cY - 12 + k * 5, cX + 78 - k * 8, cY - wobble * 0.3);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Parte superior del popote (aire: n1 = 1.0)
    const airAngle = 0.24;
    const strawTopX = straw.x + Math.sin(airAngle) * 190;
    const strawTopY = glass.waterY - Math.cos(airAngle) * 190;

    // 6. Ley de Snell para la parte sumergida del popote (n1 * sin(theta1) = n2 * sin(theta2))
    const sinTheta2 = Math.sin(airAngle) / Math.max(1.0, opt.ior);
    const refractedAngle = Math.asin(Math.min(0.95, sinTheta2));
    const lateralShift = (opt.ior - 1) * 52 * (1 + (straw.x - glass.cx) / 160);
    const subStartX = straw.x + lateralShift;
    const subLen = glass.bottomY - glass.waterY - 14;
    const subEndX = subStartX - Math.sin(refractedAngle) * subLen;
    const subEndY = glass.waterY + Math.cos(refractedAngle) * subLen;

    // 7. Cuerpo del agua dentro del vaso
    const topHalf = glass.topW / 2;
    const botHalf = glass.botW / 2;
    const waterRatio = (glass.waterY - glass.topY) / (glass.bottomY - glass.topY);
    const waterHalf = topHalf + (botHalf - topHalf) * waterRatio;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(glass.cx - waterHalf + 4, glass.waterY);
    ctx.lineTo(glass.cx + waterHalf - 4, glass.waterY);
    ctx.lineTo(glass.cx + botHalf - 5, glass.bottomY - 6);
    ctx.lineTo(glass.cx - botHalf + 5, glass.bottomY - 6);
    ctx.closePath();
    const waterGrad = ctx.createLinearGradient(glass.cx - waterHalf, glass.waterY, glass.cx + waterHalf, glass.bottomY);
    waterGrad.addColorStop(0, "rgba(130, 212, 245, 0.28)");
    waterGrad.addColorStop(0.5, "rgba(72, 168, 224, 0.18)");
    waterGrad.addColorStop(1, "rgba(176, 232, 255, 0.34)");
    ctx.fillStyle = waterGrad;
    ctx.fill();
    ctx.clip();

    // Popote sumergido con desplazamiento Snell + aberración cromática de dispersión
    if (!lowPower && opt.dispersion > 0.05) {
      const shiftRgb = opt.dispersion * 4.5;
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(255, 68, 108, 0.45)";
      ctx.beginPath();
      ctx.moveTo(subStartX - shiftRgb, glass.waterY);
      ctx.lineTo(subEndX - shiftRgb, subEndY);
      ctx.stroke();
      ctx.strokeStyle = "rgba(56, 198, 255, 0.45)";
      ctx.beginPath();
      ctx.moveTo(subStartX + shiftRgb, glass.waterY);
      ctx.lineTo(subEndX + shiftRgb, subEndY);
      ctx.stroke();
    }

    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(subStartX, glass.waterY);
    ctx.lineTo(subEndX, subEndY);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.48)";
    ctx.beginPath();
    ctx.moveTo(subStartX - 3, glass.waterY);
    ctx.lineTo(subEndX - 3, subEndY);
    ctx.stroke();

    // Burbujas dinámicas con interferencia iridiscente
    for (const b of bubbles) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(225, 246, 255, 0.22)";
      ctx.fill();
      if (!lowPower && opt.interference > 0.1) {
        const hue = (b.phase * 65 + b.x) % 360;
        ctx.strokeStyle = `hsla(${hue}, 95%, 76%, ${(0.35 + opt.interference * 0.55).toFixed(2)})`;
      } else {
        ctx.strokeStyle = "rgba(225, 246, 255, 0.65)";
      }
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
    ctx.restore();

    // Menisco superficial del agua con interferencia
    ctx.beginPath();
    ctx.ellipse(glass.cx, glass.waterY, waterHalf - 4, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(186, 234, 255, 0.22)";
    ctx.fill();
    ctx.strokeStyle =
      !lowPower && opt.interference > 0.15
        ? `rgba(196, 232, 255, ${(0.45 + opt.interference * 0.4).toFixed(2)})`
        : "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Parte aérea del popote (encima del agua)
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#fb923c";
    ctx.beginPath();
    ctx.moveTo(straw.x, glass.waterY);
    ctx.lineTo(strawTopX, strawTopY);
    ctx.stroke();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.58)";
    ctx.beginPath();
    ctx.moveTo(straw.x - 3, glass.waterY);
    ctx.lineTo(strawTopX - 3, strawTopY);
    ctx.stroke();

    // 8. Contorno de cristal y reflexión Fresnel
    ctx.beginPath();
    ctx.moveTo(glass.cx - topHalf, glass.topY);
    ctx.lineTo(glass.cx - botHalf, glass.bottomY);
    ctx.lineTo(glass.cx + botHalf, glass.bottomY);
    ctx.lineTo(glass.cx + topHalf, glass.topY);
    ctx.strokeStyle = `rgba(230, 244, 255, ${(0.28 + opt.fresnel * 0.65).toFixed(2)})`;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Borde superior del vaso
    ctx.beginPath();
    ctx.ellipse(glass.cx, glass.topY, topHalf, 12, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.35 + opt.fresnel * 0.55).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Reflejos Fresnel laterales + dispersión en borde del cristal
    if (!lowPower && opt.fresnel > 0.05) {
      const leftRim = ctx.createLinearGradient(glass.cx - topHalf, 0, glass.cx - topHalf + 26, 0);
      leftRim.addColorStop(0, `rgba(255, 255, 255, ${(opt.fresnel * 0.45).toFixed(2)})`);
      leftRim.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = leftRim;
      ctx.fillRect(glass.cx - topHalf + 3, glass.topY + 12, 24, glass.bottomY - glass.topY - 20);

      if (opt.dispersion > 0.08) {
        ctx.strokeStyle = `rgba(255, 72, 130, ${(opt.dispersion * 0.42).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(glass.cx - topHalf - 2, glass.topY + 4);
        ctx.lineTo(glass.cx - botHalf - 2, glass.bottomY - 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(60, 210, 255, ${(opt.dispersion * 0.42).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(glass.cx + topHalf + 2, glass.topY + 4);
        ctx.lineTo(glass.cx + botHalf + 2, glass.bottomY - 2);
        ctx.stroke();
      }
    }

    // 9. Difracción (destello estelar en el borde iluminado) + Bloom umbralizado
    if (!lowPower && (opt.diffraction > 0.05 || opt.bloom > 0.05)) {
      const gx = glass.cx - topHalf + 18;
      const gy = glass.topY + 16;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      if (opt.bloom > 0.05) {
        const bGrad = ctx.createRadialGradient(gx, gy, 2, gx, gy, 54 * opt.bloom + 14);
        bGrad.addColorStop(0, `rgba(255, 252, 232, ${(opt.bloom * 0.85).toFixed(2)})`);
        bGrad.addColorStop(1, "rgba(255, 252, 232, 0)");
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        ctx.arc(gx, gy, 54 * opt.bloom + 14, 0, Math.PI * 2);
        ctx.fill();
      }
      if (opt.diffraction > 0.05) {
        const rayLen = 28 + opt.diffraction * 56;
        ctx.strokeStyle = `rgba(255, 250, 224, ${(opt.diffraction * 0.72).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        for (let r = 0; r < 6; r += 1) {
          const ang = (r / 6) * Math.PI + 0.25;
          ctx.beginPath();
          ctx.moveTo(gx - Math.cos(ang) * rayLen, gy - Math.sin(ang) * rayLen);
          ctx.lineTo(gx + Math.cos(ang) * rayLen, gy + Math.sin(ang) * rayLen);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 10. Polvo en suspensión que se ilumina al cruzar el haz de ventana
    if (!lowPower && opt.dustDensity > 0.02) {
      const visibleCount = Math.round(dust.length * opt.dustDensity);
      for (let i = 0; i < visibleCount; i += 1) {
        const p = dust[i];
        const inBeam = pointInBeam(p.x, p.y);
        ctx.beginPath();
        ctx.arc(p.x, p.y, inBeam ? p.r * 1.45 : p.r * 0.85, 0, Math.PI * 2);
        ctx.fillStyle = inBeam
          ? "rgba(255, 246, 206, 0.86)"
          : "rgba(180, 198, 228, 0.14)";
        ctx.fill();
      }
    }

    telEl.textContent = `Snell n = ${opt.ior.toFixed(2)} · Velocidad popote: ${Math.round(Math.abs(straw.vx))} px/s · Burbujas activas: ${bubbles.length}${lowPower ? " · MODO BAJO CONSUMO" : ""}`;
    requestAnimationFrame(draw);
  }

  // Interacción con el popote
  const mapClientX = (clientX) => {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * canvas.width;
  };
  canvas.addEventListener("pointerdown", (e) => {
    straw.dragging = true;
    straw.targetX = Math.max(glass.cx - 64, Math.min(glass.cx + 64, mapClientX(e.clientX)));
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!straw.dragging) return;
    straw.targetX = Math.max(glass.cx - 64, Math.min(glass.cx + 64, mapClientX(e.clientX)));
  });
  const stopDrag = () => {
    straw.dragging = false;
  };
  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);

  root.querySelector("#vaso-stir").addEventListener("click", () => {
    straw.targetX = straw.targetX < glass.cx ? glass.cx + 58 : glass.cx - 58;
    straw.vx = straw.targetX > straw.x ? 540 : -540;
    if (!getSiteState().lowPower) spawnBubbles(straw.x, 420);
  });

  // Bindings de sliders
  const bindSlider = (id, outId, key, scale = 0.01, fmt = (v) => v) => {
    const el = root.querySelector(`#${id}`);
    const out = root.querySelector(`#${outId}`);
    el.addEventListener("input", () => {
      const raw = Number(el.value);
      opt[key] = raw * scale;
      out.textContent = fmt(raw);
    });
  };
  bindSlider("v-ior", "v-ior-out", "ior", 1, (v) => v.toFixed(2));
  bindSlider("v-fresnel", "v-fresnel-out", "fresnel");
  bindSlider("v-disp", "v-disp-out", "dispersion");
  bindSlider("v-caus", "v-caus-out", "caustics");
  bindSlider("v-diff", "v-diff-out", "diffraction");
  bindSlider("v-int", "v-int-out", "interference");
  bindSlider("v-bloom", "v-bloom-out", "bloom");
  bindSlider("v-ao", "v-ao-out", "ao");
  bindSlider("v-dust", "v-dust-out", "dustDensity");

  root.querySelector("#vaso-pause").addEventListener("click", (e) => {
    opt.paused = !opt.paused;
    e.currentTarget.setAttribute("aria-pressed", String(opt.paused));
    e.currentTarget.textContent = opt.paused ? "Reanudar" : "Pausar";
  });
  root.querySelector("#vaso-low-power").addEventListener("click", () => {
    updateSiteState({ lowPower: !getSiteState().lowPower });
  });

  subscribeSiteState((next) => {
    const btn = root.querySelector("#vaso-low-power");
    if (btn) {
      btn.setAttribute("aria-pressed", String(next.lowPower));
      btn.textContent = next.lowPower ? "Reactivar efectos ópticos" : "Bajo consumo / Sin efectos ópticos";
    }
  });

  requestAnimationFrame(draw);
}
