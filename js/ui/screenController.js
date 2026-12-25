/* ==========================================================
   CYBER SAFETY QUEST — Screen & Interactive Modal Controller
   Menu, How To Play, 24-Phase Select, Pause, Complete, GameOver, Victory
   ========================================================== */

import { GAME_CONFIG, GAME_STATES } from "../config.js";
import { PHASES } from "../data/phases.js";

export class ScreenController {
  constructor() {
    this.screens = {
      [GAME_STATES.MENU]: document.getElementById("screen-menu"),
      [GAME_STATES.HOWTO]: document.getElementById("screen-howto"),
      [GAME_STATES.LEVELS]: document.getElementById("screen-levels"),
      [GAME_STATES.PAUSED]: document.getElementById("screen-pause"),
      [GAME_STATES.LEVEL_COMPLETE]: document.getElementById("screen-level-complete"),
      [GAME_STATES.GAME_OVER]: document.getElementById("screen-gameover"),
      [GAME_STATES.VICTORY]: document.getElementById("screen-victory"),
      [GAME_STATES.THREAT]: document.getElementById("screen-threat"),
    };

    this.menuBestScore = document.getElementById("menu-best-score");
    this.menuPhasesCleared = document.getElementById("menu-phases-cleared");
    this.menuBestAcc = document.getElementById("menu-best-acc");
    this.menuSoundBtn = document.getElementById("btn-menu-sound");
    this.phaseGrid = document.getElementById("phase-grid");

    // Threat modal elements
    this.threatModalCard = document.getElementById("threat-modal-card");
    this.threatTimerFill = document.getElementById("threat-timer-fill");
    this.threatBadge = document.getElementById("threat-badge");
    this.threatTitle = document.getElementById("threat-title");
    this.threatArtifact = document.getElementById("threat-artifact");
    this.threatPrompt = document.getElementById("threat-prompt");
    this.threatChoices = document.getElementById("threat-choices");
  }

  showState(state) {
    Object.entries(this.screens).forEach(([key, el]) => {
      if (!el) return;
      el.classList.toggle("active", key === state);
    });
  }

  updateMenuStats(save) {
    const clearedCount = Object.keys(save.clearedPhases || {}).length;
    this.menuBestScore.textContent = String(save.bestScore || 0);
    this.menuPhasesCleared.textContent = `${clearedCount} / ${GAME_CONFIG.TOTAL_PHASES}`;
    this.menuBestAcc.textContent = `${save.bestAccuracy || 0}%`;
    this.menuSoundBtn.textContent = save.soundEnabled ? "🔊 Sound: ON" : "🔇 Sound: OFF";
  }

  renderPhaseGrid(save, onSelectPhase) {
    this.phaseGrid.innerHTML = "";
    PHASES.forEach((p) => {
      const rec = save.clearedPhases?.[p.phase];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "phase-tile";
      if (p.level >= 2) btn.classList.add("level-2");
      if (p.isBoss) btn.classList.add("boss");
      if (rec && rec.stars > 0) btn.classList.add("cleared");

      const stars = rec ? "★".repeat(rec.stars) + "☆".repeat(3 - rec.stars) : "☆☆☆";
      btn.innerHTML = `
        <span class="p-num">PHASE ${p.code} ${p.isBoss ? "👑" : ""}</span>
        <span class="p-name">${p.name}</span>
        <span class="p-meta">LVL ${p.level} • ≥${p.targetAccuracy}%</span>
        <span class="p-stars">${stars}</span>
      `;
      btn.addEventListener("click", () => onSelectPhase(p.phase));
      this.phaseGrid.appendChild(btn);
    });
  }

  populatePause(phase, score) {
    document.getElementById("pause-phase-info").textContent =
      `Level ${phase.level} • Phase ${phase.code} (${phase.name}) • Score ${Math.floor(score)}`;
  }

  populateLevelComplete(summary) {
    document.getElementById("lc-title").textContent = summary.title || "Level Completed!";
    document.getElementById("lc-subtitle").textContent = summary.subtitle || "";
    document.getElementById("lc-score").textContent = String(Math.floor(summary.score));
    document.getElementById("lc-acc").textContent = `${summary.accuracy}%`;
    document.getElementById("lc-correct").textContent = String(summary.correct);
    document.getElementById("lc-wrong").textContent = String(summary.wrong);
    document.getElementById("btn-lc-next").textContent = summary.nextLabel || "▶ Next Phase";
  }

  populateGameOver(summary) {
    document.getElementById("go-reason").textContent = summary.reason || "System compromised!";
    document.getElementById("go-score").textContent = String(Math.floor(summary.score));
    document.getElementById("go-acc").textContent = `${summary.accuracy}%`;
    document.getElementById("go-correct").textContent = String(summary.correct);
    document.getElementById("go-phase").textContent = `${String(summary.phaseNum).padStart(2, "0")} / 24`;
  }

  populateVictory(summary, bestScore) {
    document.getElementById("vic-score").textContent = String(Math.floor(summary.score));
    document.getElementById("vic-acc").textContent = `${summary.accuracy}%`;
    document.getElementById("vic-best").textContent = String(Math.max(bestScore, Math.floor(summary.score)));
    document.getElementById("vic-combo").textContent = `x${summary.maxCombo}`;
  }

  openThreatModal(challenge, onChoose) {
    this.threatModalCard.classList.toggle("password-mode", challenge.mode === "password");
    this.threatBadge.textContent = challenge.mode === "password" ? `🔐 ${challenge.type}` : `⚠ ${challenge.type}`;
    this.threatTitle.textContent = challenge.title;
    this.threatArtifact.textContent = challenge.artifact;
    this.threatPrompt.textContent = challenge.prompt;
    this.threatTimerFill.style.width = "100%";
    this.threatChoices.innerHTML = "";

    challenge.choices.forEach((choice, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "threat-choice-btn";
      btn.textContent = `${idx + 1}.  ${choice.label}`;
      btn.addEventListener("click", () => onChoose(choice, challenge));
      this.threatChoices.appendChild(btn);
    });

    this.showState(GAME_STATES.THREAT);
  }

  updateThreatTimer(ratio) {
    const clamped = Math.max(0, Math.min(1, ratio));
    this.threatTimerFill.style.width = `${(clamped * 100).toFixed(1)}%`;
  }
}
