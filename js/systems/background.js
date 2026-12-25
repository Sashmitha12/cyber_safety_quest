/* ==========================================================
   CYBER SAFETY QUEST — Animated Cyberpunk Digital Arena
   Perspective neon grid, binary streams, floating nodes, city silhouettes
   ========================================================== */

export class CyberBackground {
  constructor() {
    this.time = 0;
    this.streams = [];
    this.stars = [];
    this.buildings = [];
    this.width = 0;
    this.height = 0;
    this.accent = "#00f0ff";
  }

  resize(width, height) {
    this.width = width;
    this.height = height;

    // Matrix / data stream columns
    const colCount = Math.max(12, Math.floor(width / 68));
    this.streams = Array.from({ length: colCount }, (_, i) => ({
      x: (i + 0.5) * (width / colCount) + (Math.random() - 0.5) * 18,
      y: Math.random() * height,
      speed: 55 + Math.random() * 115,
      len: 8 + Math.floor(Math.random() * 10),
      charSeed: Math.floor(Math.random() * 100),
      alpha: 0.08 + Math.random() * 0.14,
    }));

    // Floating cyber dust particles
    const starCount = Math.min(85, Math.floor((width * height) / 14000));
    this.stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.72,
      r: 0.8 + Math.random() * 2.1,
      twinkle: Math.random() * Math.PI * 2,
      spd: 0.8 + Math.random() * 1.8,
      color: Math.random() > 0.45 ? "#00f0ff" : "#b388ff",
    }));

    // Cyber skyline silhouettes
    this.buildings = [];
    let bx = 0;
    while (bx < width + 60) {
      const bw = 34 + Math.random() * 58;
      const bh = 38 + Math.random() * 115;
      this.buildings.push({
        x: bx,
        w: bw,
        h: bh,
        lights: Math.random() > 0.35,
      });
      bx += bw + 4 + Math.random() * 10;
    }
  }

  setAccent(color) {
    this.accent = color || "#00f0ff";
  }

  update(dt, intensity = 1) {
    this.time += dt * intensity;
    for (const s of this.streams) {
      s.y += s.speed * dt * (0.7 + intensity * 0.35);
      if (s.y - s.len * 18 > this.height) {
        s.y = -Math.random() * 160;
      }
    }
    for (const st of this.stars) {
      st.twinkle += dt * st.spd;
    }
  }

  render(ctx, width, height, level = 1, isBoss = false) {
    if (width !== this.width || height !== this.height) {
      this.resize(width, height);
    }

    const horizonY = height * 0.54;

    // 1. Deep cyber sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    if (isBoss) {
      sky.addColorStop(0, "#120416");
      sky.addColorStop(0.5, "#1b0729");
      sky.addColorStop(1, "#090212");
    } else if (level >= 2) {
      sky.addColorStop(0, "#08061c");
      sky.addColorStop(0.52, "#130b33");
      sky.addColorStop(1, "#050714");
    } else {
      sky.addColorStop(0, "#05091a");
      sky.addColorStop(0.52, "#0b1436");
      sky.addColorStop(1, "#050714");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // 2. Ambient aurora glow behind horizon
    const glow = ctx.createRadialGradient(width * 0.5, horizonY, 20, width * 0.5, horizonY, width * 0.56);
    glow.addColorStop(0, isBoss ? "rgba(255,46,147,0.28)" : "rgba(124,58,237,0.24)");
    glow.addColorStop(0.45, "rgba(0,240,255,0.12)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // 3. Stars / data motes
    for (const st of this.stars) {
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(st.twinkle));
      ctx.globalAlpha = a;
      ctx.fillStyle = st.color;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 4. Falling binary data streams
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = "center";
    for (const s of this.streams) {
      ctx.fillStyle = isBoss ? "#ff2e93" : this.accent;
      for (let i = 0; i < s.len; i++) {
        const cy = s.y - i * 16;
        if (cy < -16 || cy > height) continue;
        ctx.globalAlpha = s.alpha * (1 - i / s.len);
        const bit = ((s.charSeed + i + Math.floor(this.time * 4)) & 1) === 0 ? "0" : "1";
        ctx.fillText(bit, s.x, cy);
      }
    }
    ctx.globalAlpha = 1;

    // 5. Cyber sun / firewall ring behind horizon
    const sunR = Math.min(width, height) * 0.16;
    const sunGrad = ctx.createLinearGradient(0, horizonY - sunR, 0, horizonY + 12);
    sunGrad.addColorStop(0, isBoss ? "rgba(255,46,147,0.34)" : "rgba(0,240,255,0.22)");
    sunGrad.addColorStop(1, "rgba(124,58,237,0.06)");
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(width * 0.5, horizonY - 8, sunR, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    // Rotating subtle hexagonal core watermark
    ctx.save();
    ctx.translate(width * 0.5, horizonY - 12);
    ctx.rotate(this.time * 0.14);
    ctx.strokeStyle = isBoss ? "rgba(255,51,102,0.35)" : "rgba(0,240,255,0.18)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const rx = Math.cos(a) * (sunR * 1.18);
      const ry = Math.sin(a) * (sunR * 1.18);
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // 6. Distant skyline silhouette
    ctx.fillStyle = "rgba(6, 10, 26, 0.85)";
    for (const b of this.buildings) {
      ctx.fillRect(b.x, horizonY - b.h, b.w, b.h + 2);
      if (b.lights) {
        ctx.fillStyle = isBoss ? "rgba(255,46,147,0.22)" : "rgba(0,240,255,0.16)";
        for (let wy = horizonY - b.h + 10; wy < horizonY - 12; wy += 16) {
          ctx.fillRect(b.x + 6, wy, b.w - 12, 2);
        }
        ctx.fillStyle = "rgba(6, 10, 26, 0.85)";
      }
    }

    // 7. Perspective Neon Floor Grid
    ctx.save();
    ctx.fillStyle = "rgba(6, 9, 24, 0.9)";
    ctx.fillRect(0, horizonY, width, height - horizonY);

    ctx.strokeStyle = isBoss ? "rgba(255,46,147,0.32)" : "rgba(0,240,255,0.24)";
    ctx.lineWidth = 1;

    // Horizontal perspective lines scrolling toward player
    const rows = 14;
    const scroll = (this.time * 0.9) % 1;
    for (let i = 0; i <= rows; i++) {
      const t = (i + scroll) / rows;
      const py = horizonY + Math.pow(t, 2.2) * (height - horizonY);
      ctx.globalAlpha = 0.14 + t * 0.42;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();
    }

    // Vertical converging grid lines
    const vCount = 16;
    const cx = width * 0.5;
    ctx.globalAlpha = 0.25;
    for (let i = -vCount / 2; i <= vCount / 2; i++) {
      const bottomX = cx + (i / (vCount / 2)) * (width * 0.92);
      const topX = cx + (i / (vCount / 2)) * (width * 0.12);
      ctx.beginPath();
      ctx.moveTo(topX, horizonY);
      ctx.lineTo(bottomX, height);
      ctx.stroke();
    }
    ctx.restore();

    // 8. Horizon neon divider laser line
    ctx.save();
    ctx.strokeStyle = isBoss ? "#ff2e93" : this.accent;
    ctx.lineWidth = 2;
    ctx.shadowColor = isBoss ? "#ff2e93" : this.accent;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(width, horizonY);
    ctx.stroke();
    ctx.restore();

    // 9. Firewall defense floor boundary
    const floorY = height - (width < 780 ? 142 : 96);
    ctx.save();
    const grad = ctx.createLinearGradient(0, floorY, width, floorY);
    grad.addColorStop(0, "rgba(0,240,255,0.08)");
    grad.addColorStop(0.5, isBoss ? "rgba(255,51,102,0.55)" : "rgba(0,245,160,0.45)");
    grad.addColorStop(1, "rgba(0,240,255,0.08)");
    ctx.strokeStyle = grad;
    ctx.setLineDash([12, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(width, floorY);
    ctx.stroke();
    ctx.restore();
  }
}
