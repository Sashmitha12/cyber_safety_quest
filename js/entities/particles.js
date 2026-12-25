/* ==========================================================
   CYBER SAFETY QUEST — Particle, Shockwave & Beam FX System
   ========================================================== */

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.shockwaves = [];
    this.floaters = [];
    this.beams = [];
  }

  clear() {
    this.particles.length = 0;
    this.shockwaves.length = 0;
    this.floaters.length = 0;
    this.beams.length = 0;
  }

  burst(x, y, color, count = 18, speed = 220, size = 3.5) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = speed * (0.4 + Math.random() * 0.85);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0.45 + Math.random() * 0.4,
        maxLife: 0.85,
        size: size * (0.6 + Math.random() * 0.8),
        color,
        gravity: 160,
        shape: Math.random() > 0.45 ? "square" : "circle",
      });
    }
  }

  trail(x, y, color, count = 2) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 35,
        vy: 60 + Math.random() * 55,
        life: 0.25 + Math.random() * 0.16,
        maxLife: 0.41,
        size: 2.2 + Math.random() * 2.2,
        color,
        gravity: 0,
        shape: "circle",
      });
    }
  }

  shockwave(x, y, color, maxRadius = 110) {
    this.shockwaves.push({
      x,
      y,
      r: 10,
      maxRadius,
      color,
      life: 0.42,
      maxLife: 0.42,
    });
  }

  beam(x1, y1, x2, y2, color, width = 5) {
    this.beams.push({
      x1,
      y1,
      x2,
      y2,
      color,
      width,
      life: 0.24,
      maxLife: 0.24,
    });
  }

  floatText(x, y, text, color = "#00f0ff", size = 18) {
    this.floaters.push({
      x,
      y,
      text,
      color,
      size,
      vy: -74,
      life: 1.05,
      maxLife: 1.05,
    });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.985;
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      const prog = 1 - s.life / s.maxLife;
      s.r = 10 + (s.maxRadius - 10) * (1 - (1 - prog) * (1 - prog));
    }

    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      b.life -= dt;
      if (b.life <= 0) this.beams.splice(i, 1);
    }

    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.life -= dt;
      if (f.life <= 0) {
        this.floaters.splice(i, 1);
        continue;
      }
      f.y += f.vy * dt;
      f.vy *= 0.95;
    }
  }

  render(ctx) {
    ctx.save();

    // Shockwaves
    for (const s of this.shockwaves) {
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 3.5 * alpha + 1;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Energy Beams
    for (const b of this.beams) {
      const alpha = Math.max(0, b.life / b.maxLife);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width * (0.6 + alpha * 1.1);
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 22;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(1.5, b.width * 0.35 * alpha);
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    }

    // Particles
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      if (p.shape === "square") {
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Floating score / status popups
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const f of this.floaters) {
      const alpha = Math.min(1, (f.life / f.maxLife) * 1.35);
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${f.size}px "Orbitron", sans-serif`;
      ctx.shadowColor = f.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }

    ctx.restore();
  }
}
