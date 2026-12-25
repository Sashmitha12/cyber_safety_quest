/* ==========================================================
   CYBER SAFETY QUEST — Animated Cyber Hero Sprite
   Hover armor, neon visor, energy shield dome, thruster trails
   ========================================================== */

import { GAME_CONFIG } from "../config.js";

export class CyberHero {
  constructor(width = 800, height = 600) {
    this.r = GAME_CONFIG.HERO_RADIUS;
    this.reset(width, height);
  }

  reset(width, height) {
    const floorOffset = width < 780 ? 182 : 138;
    this.x = width * 0.5;
    this.baseY = height - floorOffset;
    this.y = this.baseY;
    this.vx = 0;
    this.vy = 0;
    this.tilt = 0;
    this.bob = 0;
    this.invuln = 0;
    this.shieldFlash = 0;
    this.pulseTimer = 0;
    this.pulseCooldown = 0;
    this.hitFlash = 0;
  }

  resize(width, height) {
    const floorOffset = width < 780 ? 182 : 138;
    this.baseY = height - floorOffset;
    this.x = Math.max(this.r + 16, Math.min(width - this.r - 16, this.x));
    this.y = Math.max(this.baseY - 72, Math.min(this.baseY + 28, this.y));
  }

  triggerShieldFlash() {
    this.shieldFlash = 0.45;
  }

  triggerHit() {
    this.invuln = GAME_CONFIG.INVULN_DURATION;
    this.hitFlash = 0.45;
  }

  triggerPulse() {
    if (this.pulseCooldown > 0) return false;
    this.pulseTimer = 0.25;
    this.pulseCooldown = GAME_CONFIG.PULSE_COOLDOWN;
    return true;
  }

  update(dt, axis, width, particles) {
    this.bob += dt * 4.5;
    if (this.invuln > 0) this.invuln = Math.max(0, this.invuln - dt);
    if (this.shieldFlash > 0) this.shieldFlash = Math.max(0, this.shieldFlash - dt);
    if (this.pulseTimer > 0) this.pulseTimer = Math.max(0, this.pulseTimer - dt);
    if (this.pulseCooldown > 0) this.pulseCooldown = Math.max(0, this.pulseCooldown - dt);
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);

    const speed = GAME_CONFIG.HERO_BASE_SPEED * (axis.dash ? GAME_CONFIG.HERO_DASH_BOOST : 1);
    let targetVx = axis.x * speed;

    // Mobile/mouse direct steering support
    if (axis.x === 0 && axis.pointerTargetX !== null) {
      const diff = axis.pointerTargetX - this.x;
      if (Math.abs(diff) > 8) {
        targetVx = Math.max(-speed * 1.15, Math.min(speed * 1.15, diff * 7.5));
      }
    }

    this.vx += (targetVx - this.vx) * Math.min(1, dt * 16);
    this.vy += (axis.y * GAME_CONFIG.HERO_VERTICAL_SPEED - this.vy) * Math.min(1, dt * 14);

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Clamp to combat zone
    const pad = this.r + 18;
    this.x = Math.max(pad, Math.min(width - pad, this.x));
    this.y = Math.max(this.baseY - 76, Math.min(this.baseY + 26, this.y));

    // Smooth bank tilt when moving
    const targetTilt = (this.vx / GAME_CONFIG.HERO_BASE_SPEED) * 0.24;
    this.tilt += (targetTilt - this.tilt) * Math.min(1, dt * 12);

    // Thruster particle trail
    if (particles && Math.random() < 0.7) {
      particles.trail(this.x, this.y + this.r + 4, this.shieldFlash > 0 ? "#00f5a0" : "#00f0ff", 1);
    }
  }

  render(ctx) {
    // Flicker during invulnerability frames
    if (this.invuln > 0 && Math.floor(this.invuln * 18) % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      this.drawSprite(ctx);
      ctx.restore();
      return;
    }
    this.drawSprite(ctx);
  }

  drawSprite(ctx) {
    const hoverY = Math.sin(this.bob) * 3.5;

    ctx.save();
    ctx.translate(this.x, this.y + hoverY);
    ctx.rotate(this.tilt);

    // Ground hover shadow
    ctx.fillStyle = "rgba(0, 240, 255, 0.22)";
    ctx.beginPath();
    ctx.ellipse(0, this.r + 12, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Twin neon thruster flames
    const flameH = 11 + Math.sin(this.bob * 5) * 4 + (Math.abs(this.vx) > 60 ? 5 : 0);
    ctx.fillStyle = "#00f0ff";
    ctx.shadowColor = "#00f0ff";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(-12, 16);
    ctx.lineTo(-7, 16 + flameH);
    ctx.lineTo(-2, 16);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2, 16);
    ctx.lineTo(7, 16 + flameH);
    ctx.lineTo(12, 16);
    ctx.fill();

    // Winged shoulder blades
    ctx.fillStyle = "#1e1b4b";
    ctx.strokeStyle = this.hitFlash > 0 ? "#ff3366" : "#00f0ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-26, 2);
    ctx.lineTo(-14, -10);
    ctx.lineTo(-14, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(26, 2);
    ctx.lineTo(14, -10);
    ctx.lineTo(14, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Core armored cyber chassis
    const bodyGrad = ctx.createLinearGradient(-18, -22, 18, 20);
    bodyGrad.addColorStop(0, this.hitFlash > 0 ? "#ff3366" : "#38bdf8");
    bodyGrad.addColorStop(0.55, "#6d28d9");
    bodyGrad.addColorStop(1, "#0f172a");
    ctx.fillStyle = bodyGrad;
    ctx.shadowColor = this.hitFlash > 0 ? "#ff3366" : "#7c3aed";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(17, -10);
    ctx.lineTo(15, 14);
    ctx.lineTo(0, 21);
    ctx.lineTo(-15, 14);
    ctx.lineTo(-17, -10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Helmet Visor
    ctx.fillStyle = "#050918";
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.roundRect(-12, -10, 24, 9, 4.5);
    ctx.fill();
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Glowing Visor Eyes
    ctx.fillStyle = this.hitFlash > 0 ? "#ff5577" : "#00f5a0";
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(-5, -5.5, 2.2, 0, Math.PI * 2);
    ctx.arc(5, -5.5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Chest shield emblem
    ctx.strokeStyle = "#00f5a0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(6, 5);
    ctx.lineTo(4.5, 12);
    ctx.lineTo(0, 15);
    ctx.lineTo(-4.5, 12);
    ctx.lineTo(-6, 5);
    ctx.closePath();
    ctx.stroke();

    // Active Energy Shield Dome (always subtle, bright on absorb/pulse)
    const shieldAlpha = this.shieldFlash > 0 ? 0.85 : this.pulseTimer > 0 ? 0.65 : 0.2;
    const shieldColor = this.shieldFlash > 0 ? "#00f5a0" : this.hitFlash > 0 ? "#ff3366" : "#00f0ff";
    ctx.strokeStyle = shieldColor;
    ctx.globalAlpha = shieldAlpha;
    ctx.lineWidth = this.shieldFlash > 0 ? 3.2 : 1.5;
    ctx.shadowColor = shieldColor;
    ctx.shadowBlur = this.shieldFlash > 0 ? 20 : 8;
    ctx.beginPath();
    ctx.arc(0, 0, this.r + 7 + (this.pulseTimer > 0 ? 6 : 0), 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }
}
