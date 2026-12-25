/* ==========================================================
   CYBER SAFETY QUEST — Cyber Hazards & Power-Up Pickups
   Malware Mines, Phishing Drones, Seeker Orbs, Sweeping Lasers, Shield Cells
   ========================================================== */

export class Hazard {
  constructor(type, arenaWidth, arenaHeight, speedScale = 1, heroX = arenaWidth * 0.5) {
    this.type = type; // "mine" | "drone" | "seeker" | "laser"
    this.age = 0;
    this.dead = false;
    this.grazed = false;

    if (type === "mine") {
      this.r = 16;
      this.x = 40 + Math.random() * (arenaWidth - 80);
      this.y = -24;
      this.vx = (Math.random() - 0.5) * 40 * speedScale;
      this.vy = (135 + Math.random() * 55) * speedScale;
    } else if (type === "drone") {
      this.r = 17;
      const fromLeft = Math.random() > 0.5;
      this.x = fromLeft ? -26 : arenaWidth + 26;
      const laneOffset = arenaWidth < 780 ? 185 : 142;
      this.y = arenaHeight - laneOffset - 38 + (Math.random() - 0.5) * 48;
      this.vx = (fromLeft ? 1 : -1) * (175 + Math.random() * 85) * speedScale;
      this.vy = 0;
      this.baseY = this.y;
    } else if (type === "seeker") {
      this.r = 15;
      this.x = 50 + Math.random() * (arenaWidth - 100);
      this.y = -22;
      const dx = heroX - this.x;
      this.vx = Math.max(-130, Math.min(130, dx * 0.45));
      this.vy = (128 + Math.random() * 35) * speedScale;
    } else {
      // Sweeping vertical warning laser beam
      this.r = 12;
      this.x = 70 + Math.random() * (arenaWidth - 140);
      this.y = 0;
      this.width = 24;
      this.warmup = 1.05; // clear telegraph before active!
      this.activeDur = 0.65;
      this.totalDur = this.warmup + this.activeDur;
    }
  }

  isLethalLaser() {
    return this.type === "laser" && this.age >= this.warmup && this.age < this.totalDur;
  }

  update(dt, arenaWidth, arenaHeight, hero, slowFactor = 1) {
    this.age += dt;
    if (this.type === "laser") {
      if (this.age >= this.totalDur) this.dead = true;
      return;
    }

    if (this.type === "drone") {
      this.x += this.vx * slowFactor * dt;
      this.y = this.baseY + Math.sin(this.age * 5.2) * 20;
      if (this.x < -70 || this.x > arenaWidth + 70) this.dead = true;
      return;
    }

    if (this.type === "seeker" && hero && this.y < hero.y - 30) {
      const steer = Math.sign(hero.x - this.x) * 145;
      this.vx += (steer - this.vx) * Math.min(1, dt * 1.45);
    }

    this.x += this.vx * slowFactor * dt;
    this.y += this.vy * slowFactor * dt;

    if (this.x < 24 || this.x > arenaWidth - 24) this.vx *= -1;
    if (this.y > arenaHeight + 40) this.dead = true;
  }

  render(ctx, arenaHeight) {
    ctx.save();

    if (this.type === "laser") {
      const isActive = this.age >= this.warmup;
      if (!isActive) {
        // Flashing telegraph strip
        const pulse = 0.25 + 0.45 * Math.sin(this.age * 24);
        ctx.fillStyle = `rgba(255, 51, 102, ${pulse * 0.28})`;
        ctx.fillRect(this.x - this.width * 0.5, 0, this.width, arenaHeight);
        ctx.strokeStyle = `rgba(255, 183, 3, ${0.45 + pulse * 0.5})`;
        ctx.setLineDash([10, 8]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, 0);
        ctx.lineTo(this.x, arenaHeight);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#ffb703";
        ctx.font = '800 12px "Orbitron", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("⚠ LASER", this.x, 128);
      } else {
        // Lethal blazing beam
        ctx.shadowColor = "#ff3366";
        ctx.shadowBlur = 24;
        ctx.fillStyle = "rgba(255, 51, 102, 0.85)";
        ctx.fillRect(this.x - this.width * 0.5, 0, this.width, arenaHeight);
        ctx.fillStyle = "#fff1f2";
        ctx.fillRect(this.x - 4, 0, 8, arenaHeight);
      }
      ctx.restore();
      return;
    }

    ctx.translate(this.x, this.y);

    if (this.type === "mine") {
      // Rotating spiked malware mine
      ctx.rotate(this.age * 2.6);
      ctx.fillStyle = "#2b0718";
      ctx.strokeStyle = "#ff3366";
      ctx.lineWidth = 2.2;
      ctx.shadowColor = "#ff3366";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      const spikes = 8;
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? this.r + 5 : this.r * 0.62;
        const a = (Math.PI * i) / spikes;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff5577";
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === "drone") {
      // Sweeping phishing drone
      const dir = this.vx >= 0 ? 1 : -1;
      ctx.scale(dir, 1);
      ctx.fillStyle = "#3b0764";
      ctx.strokeStyle = "#ff2e93";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#ff2e93";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(-10, -14);
      ctx.lineTo(-18, 0);
      ctx.lineTo(-10, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffb703";
      ctx.beginPath();
      ctx.arc(5, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === "seeker") {
      // Pulsing trojan seeker orb
      const pulse = 1 + Math.sin(this.age * 11) * 0.14;
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#451a03";
      ctx.strokeStyle = "#ff9900";
      ctx.lineWidth = 2.4;
      ctx.shadowColor = "#ff9900";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, 0, this.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(0, 0, this.r * 0.48, this.age * 4, this.age * 4 + Math.PI * 1.4);
      ctx.stroke();
    }

    ctx.restore();
  }
}

export class PowerUp {
  constructor(type, x) {
    this.type = type; // "shield" (restore life) | "slow" (bullet-time overclock)
    this.x = x;
    this.y = -24;
    this.r = 16;
    this.vy = 115;
    this.age = 0;
    this.dead = false;
  }

  update(dt, arenaHeight) {
    this.age += dt;
    this.y += this.vy * dt;
    this.x += Math.sin(this.age * 3.5) * 32 * dt;
    if (this.y > arenaHeight + 30) this.dead = true;
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    const col = this.type === "shield" ? "#00f5a0" : "#00f0ff";
    ctx.fillStyle = "rgba(7, 16, 36, 0.92)";
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    ctx.shadowColor = col;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(0, 0, this.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '16px "Segoe UI Emoji", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(this.type === "shield" ? "🛡️" : "⏱️", 0, 1);
    ctx.restore();
  }
}
