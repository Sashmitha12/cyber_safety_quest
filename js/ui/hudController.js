/* ==========================================================
   CYBER SAFETY QUEST — Futuristic HUD Telemetry Controller
   ========================================================== */

import { GAME_CONFIG } from "../config.js";

export class HudController {
  constructor() {
    this.root = document.getElementById("hud");
    this.dock = document.getElementById("action-dock");
    this.score = document.getElementById("hud-score");
    this.level = document.getElementById("hud-level");
    this.correct = document.getElementById("hud-correct");
    this.wrong = document.getElementById("hud-wrong");
    this.timer = document.getElementById("hud-timer");
    this.timerChip = document.getElementById("hud-timer-chip");
    this.combo = document.getElementById("hud-combo");
    this.lives = document.getElementById("hud-lives");
    this.phaseLabel = document.getElementById("hud-phase-label");
    this.accuracy = document.getElementById("hud-accuracy");
    this.progressFill = document.getElementById("hud-progress-fill");
    this.soundBtn = document.getElementById("btn-hud-sound");

    // Targeted card banner
    this.cardBanner = document.getElementById("active-card-banner");
    this.cardTag = document.getElementById("active-card-tag");
    this.cardCat = document.getElementById("active-card-category");
    this.cardText = document.getElementById("active-card-text");
    this.cardHint = document.getElementById("active-card-hint");

    // Boss bar
    this.bossWrap = document.getElementById("boss-bar-wrap");
    this.bossFill = document.getElementById("boss-hp-fill");
    this.bossText = document.getElementById("boss-hp-text");

    // FX overlays
    this.toast = document.getElementById("toast-banner");
    this.phaseBanner = document.getElementById("phase-banner");
    this.pbKicker = document.getElementById("pb-kicker");
    this.pbTitle = document.getElementById("pb-title");
    this.pbSub = document.getElementById("pb-sub");
    this.dmgFlash = document.getElementById("damage-vignette");
    this.shieldFlash = document.getElementById("shield-vignette");

    this.toastTimeout = null;
    this.phaseTimeout = null;
  }

  setVisible(visible) {
    this.root.classList.toggle("visible", visible);
    this.dock.classList.toggle("visible", visible);
  }

  setSoundIcon(enabled) {
    if (this.soundBtn) this.soundBtn.textContent = enabled ? "🔊" : "🔇";
  }

  update(snapshot) {
    this.score.textContent = String(Math.floor(snapshot.score));
    this.level.textContent = String(snapshot.phase.level);
    this.correct.textContent = String(snapshot.correct);
    this.wrong.textContent = String(snapshot.wrong);

    const secs = Math.max(0, Math.ceil(snapshot.timeLeft));
    this.timer.textContent = `${secs}s`;
    this.timerChip.classList.toggle("urgent", secs <= 12);

    this.combo.textContent = String(snapshot.comboMult);

    // Hearts / Shield pips with accessible label
    let heartsHtml = "";
    for (let i = 0; i < snapshot.maxLives; i++) {
      const lost = i >= snapshot.lives;
      heartsHtml += `<span class="life-heart ${lost ? "lost" : ""}" aria-hidden="true">♥</span>`;
    }
    this.lives.setAttribute("aria-label", `${snapshot.lives} of ${snapshot.maxLives} lives remaining`);
    this.lives.innerHTML = heartsHtml;

    this.phaseLabel.textContent = `PHASE ${snapshot.phase.code} / ${GAME_CONFIG.TOTAL_PHASES} • ${snapshot.phase.name}`;
    this.accuracy.textContent = `ACC ${snapshot.accuracy}% (Goal ${snapshot.targetAccuracy}%)`;
    this.accuracy.style.color =
      snapshot.accuracy >= snapshot.targetAccuracy ? "var(--neon-safe)" : "var(--neon-unsafe)";

    const pct = Math.max(0, Math.min(100, snapshot.progress * 100));
    this.progressFill.style.width = `${pct.toFixed(1)}%`;

    // Boss HP Bar
    if (snapshot.phase.isBoss) {
      this.bossWrap.classList.add("visible");
      const hpPct = Math.max(0, Math.min(100, (snapshot.bossHp / snapshot.phase.bossHp) * 100));
      this.bossFill.style.width = `${hpPct.toFixed(1)}%`;
      this.bossText.textContent = `${Math.ceil(hpPct)}%`;
    } else {
      this.bossWrap.classList.remove("visible");
    }

    // Active locked card banner
    if (snapshot.activeCard && !snapshot.activeCard.resolved) {
      const c = snapshot.activeCard.data;
      this.cardBanner.classList.add("visible");
      this.cardTag.textContent = "LOCKED DATA NODE";
      this.cardCat.textContent = c.category;
      this.cardText.textContent = `${c.icon}  ${c.text}`;
      this.cardHint.textContent = snapshot.phase.showHints ? `HINT: ${c.hint}` : "";
    } else {
      this.cardBanner.classList.remove("visible");
    }
  }

  showToast(message, kind = "info", duration = 2100) {
    if (!this.toast) return;
    this.toast.textContent = message;
    this.toast.className = `visible ${kind}`;
    clearTimeout(this.toastTimeout);
    this.toastTimeout = window.setTimeout(() => {
      this.toast.classList.remove("visible");
    }, duration);
  }

  clearToast() {
    clearTimeout(this.toastTimeout);
    if (this.toast) this.toast.classList.remove("visible");
  }

  showPhaseBanner(phase) {
    if (!this.phaseBanner) return;
    this.pbKicker.textContent = phase.isBoss
      ? "⚠ FINAL BOSS PHASE 24"
      : `LEVEL ${phase.level} • PHASE ${phase.code} / ${GAME_CONFIG.TOTAL_PHASES}`;
    this.pbTitle.textContent = phase.name;
    this.pbSub.textContent = phase.desc;
    this.phaseBanner.classList.add("visible");
    clearTimeout(this.phaseTimeout);
    this.phaseTimeout = window.setTimeout(() => {
      this.phaseBanner.classList.remove("visible");
    }, 2000);
  }

  flashDamage() {
    this.dmgFlash.classList.remove("flash");
    void this.dmgFlash.offsetWidth;
    this.dmgFlash.classList.add("flash");
  }

  flashShield() {
    this.shieldFlash.classList.remove("flash");
    void this.shieldFlash.offsetWidth;
    this.shieldFlash.classList.add("flash");
  }
}
