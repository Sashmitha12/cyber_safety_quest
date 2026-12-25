/* ==========================================================
   CYBER SAFETY QUEST — Falling Digital Behavior Cards
   Crisp vector cards with icons, category tags & lock reticles
   ========================================================== */

let cardIdCounter = 1;

export class BehaviorCard {
  constructor(data, x, y, speed, width = 206, height = 74, driftAmp = 0) {
    this.id = cardIdCounter++;
    this.data = data;
    this.x = x;
    this.originX = x;
    this.y = y;
    this.speed = speed;
    this.w = width;
    this.h = height;
    this.driftAmp = driftAmp;
    this.driftFreq = 1.2 + Math.random() * 1.1;
    this.age = 0;
    this.phase = Math.random() * Math.PI * 2;
    this.resolved = false;
    this.targeted = false;
    this.spawnY = y;
  }

  update(dt, arenaWidth, slowFactor = 1) {
    this.age += dt;
    this.y += this.speed * slowFactor * dt;
    if (this.driftAmp > 0) {
      const targetX = this.originX + Math.sin(this.age * this.driftFreq + this.phase) * this.driftAmp;
      const pad = this.w * 0.5 + 14;
      this.x = Math.max(pad, Math.min(arenaWidth - pad, targetX));
    }
  }

  getRect() {
    return { x: this.x - this.w * 0.5, y: this.y - this.h * 0.5, w: this.w, h: this.h };
  }

  render(ctx, floorY, showHint = false) {
    if (this.resolved) return;
    const { x, y, w, h } = this.getRect();
    const urgency = Math.max(0, Math.min(1, (this.y - 60) / Math.max(120, floorY - 60)));

    // Subtle neon accent color (intentionally neutral so players read behavior — NOT color-cheating!)
    const borderCol = this.targeted
      ? "#00f0ff"
      : urgency > 0.78
      ? "#ffb703"
      : "#7c3aed";

    const entryAlpha = Math.min(1, this.age / 0.28);
    ctx.save();
    ctx.globalAlpha = entryAlpha;

    // Target connector beam & corner lock reticle
    if (this.targeted) {
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#00f0ff";
      ctx.shadowBlur = 18;
      const pad = 7 + Math.sin(this.age * 10) * 2;
      const arm = 14;
      // TL
      ctx.beginPath();
      ctx.moveTo(x - pad, y - pad + arm);
      ctx.lineTo(x - pad, y - pad);
      ctx.lineTo(x - pad + arm, y - pad);
      // TR
      ctx.moveTo(x + w + pad - arm, y - pad);
      ctx.lineTo(x + w + pad, y - pad);
      ctx.lineTo(x + w + pad, y - pad + arm);
      // BL
      ctx.moveTo(x - pad, y + h + pad - arm);
      ctx.lineTo(x - pad, y + h + pad);
      ctx.lineTo(x - pad + arm, y + h + pad);
      // BR
      ctx.moveTo(x + w + pad - arm, y + h + pad);
      ctx.lineTo(x + w + pad, y + h + pad);
      ctx.lineTo(x + w + pad, y + h + pad - arm);
      ctx.stroke();
    }

    // Card Glass Panel
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    if (this.targeted) {
      bg.addColorStop(0, "rgba(12, 30, 68, 0.96)");
      bg.addColorStop(1, "rgba(22, 16, 56, 0.96)");
    } else {
      bg.addColorStop(0, "rgba(11, 18, 44, 0.9)");
      bg.addColorStop(1, "rgba(18, 12, 42, 0.9)");
    }
    ctx.fillStyle = bg;
    ctx.shadowColor = borderCol;
    ctx.shadowBlur = this.targeted ? 20 : 10;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill();
    ctx.lineWidth = this.targeted ? 2.4 : 1.5;
    ctx.strokeStyle = borderCol;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Top metadata pill
    ctx.fillStyle = this.targeted ? "#00f0ff" : "#a78bfa";
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(this.data.category, x + 12, y + 14);

    // Subtle proximity danger gauge bar on top-right
    const barW = 46;
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(x + w - barW - 10, y + 11, barW, 5);
    ctx.fillStyle = urgency > 0.75 ? "#ff3366" : urgency > 0.48 ? "#ffb703" : "#00f0ff";
    ctx.fillRect(x + w - barW - 10, y + 11, barW * urgency, 5);

    // Icon badge
    ctx.font = '21px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(this.data.icon, x + 24, y + h * 0.58);

    // Short readable behavior label (wrapped cleanly inside card)
    ctx.fillStyle = "#f8fafc";
    ctx.font = '700 13px "Rajdhani", "Segoe UI", sans-serif';
    ctx.textAlign = "left";
    const maxTextW = w - 54;
    const words = this.data.short.split(" ");
    let line1 = "";
    let line2 = "";
    for (const word of words) {
      const test = line1 ? `${line1} ${word}` : word;
      if (ctx.measureText(test).width <= maxTextW) {
        line1 = test;
      } else {
        line2 = line2 ? `${line2} ${word}` : word;
      }
    }
    if (line2) {
      ctx.fillText(line1, x + 44, y + 36);
      ctx.fillText(line2, x + 44, y + 53);
    } else {
      ctx.fillText(line1, x + 44, y + 44);
    }

    // Optional training badge hint in Phase 1-5
    if (showHint && this.targeted) {
      ctx.fillStyle = "rgba(255, 183, 3, 0.92)";
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText("PRESS 1=SAFE • 2=UNSAFE", this.x, y + h + 11);
    }

    ctx.restore();
  }
}
