/* ==========================================================
   CYBER SAFETY QUEST (G0400) — Core Game Engine & State Machine
   Fixed-timestep simulation, 24-phase campaign, Level 1 & Level 2
   ========================================================== */

import { GAME_CONFIG, GAME_STATES } from "./config.js";
import { PHASES, getPhaseByNumber } from "./data/phases.js";
import { THREAT_CHALLENGES } from "./data/challenges.js";
import { CyberBackground } from "./systems/background.js";
import { ParticleSystem } from "./entities/particles.js";
import { CyberHero } from "./entities/hero.js";
import { WaveSpawner } from "./systems/spawner.js";
import { circleOverlap, circleRectOverlap, findNearestCard, pointInRect } from "./systems/collision.js";
import {
  loadSave,
  recordPhaseClear,
  recordRunStats,
  resetSave,
  setSoundPreference,
} from "./storage.js";

export function computeAccuracy(correct, wrong) {
  const total = correct + wrong;
  if (total === 0) return 100;
  return Math.round((correct / total) * 100);
}

export class GameEngine {
  constructor(canvas, audio, hud, screens) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.audio = audio;
    this.hud = hud;
    this.screens = screens;

    this.width = 960;
    this.height = 640;
    this.dpr = 1;

    this.save = loadSave();
    this.state = GAME_STATES.MENU;
    this.input = null;

    this.bg = new CyberBackground();
    this.particles = new ParticleSystem();
    this.hero = new CyberHero(this.width, this.height);
    this.spawner = new WaveSpawner();

    // Active run telemetry
    this.mode = "campaign"; // "campaign" | "level2_rush" | "solo_phase"
    this.phaseIndex = 0; // 0..23
    this.phase = PHASES[0];
    this.score = 0;
    this.correct = 0;
    this.wrong = 0;
    this.phaseCorrect = 0;
    this.phaseWrong = 0;
    this.phaseClearedCards = 0;
    this.lives = GAME_CONFIG.MAX_LIVES_L1;
    this.maxLives = GAME_CONFIG.MAX_LIVES_L1;
    this.timeLeft = GAME_CONFIG.LEVEL_1_RUN_TIME;
    this.combo = 0;
    this.comboMult = 1;
    this.maxCombo = 1;
    this.bossHp = 0;
    this.slowMoTimer = 0;
    this.screenShake = 0;

    // Active entities
    this.cards = [];
    this.hazards = [];
    this.powerups = [];
    this.lockedCardId = null;

    // Threat challenge scheduler
    this.activeChallenge = null;
    this.challengeTimeLeft = 0;
    this.challengesTriggered = 0;
    this.nextChallengeThreshold = 3;
    this.usedChallengeIds = new Set();

    // RAF loop
    this.lastTime = 0;
    this.rafId = null;

    this.hud.setSoundIcon(this.save.soundEnabled);
    this.screens.updateMenuStats(this.save);
    this.screens.renderPhaseGrid(this.save, (phaseNum) => this.startSoloPhase(phaseNum));
  }

  attachInput(inputManager) {
    this.input = inputManager;
  }

  resize(width, height, dpr = 1) {
    this.width = Math.max(320, width);
    this.height = Math.max(420, height);
    this.dpr = dpr;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.bg.resize(this.width, this.height);
    this.hero.resize(this.width, this.height);
  }

  getFloorY() {
    return this.height - (this.width < 780 ? 142 : 96);
  }

  startLoop() {
    this.lastTime = performance.now();
    const tick = (now) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(GAME_CONFIG.MAX_DT, Math.max(0.001, rawDt));
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
  }

  // ---------------- STATE TRANSITIONS ----------------
  goToMenu() {
    this.audio.stopAmbient();
    this.state = GAME_STATES.MENU;
    this.hud.setVisible(false);
    this.save = loadSave();
    this.screens.updateMenuStats(this.save);
    this.screens.showState(GAME_STATES.MENU);
  }

  openHowTo() {
    this.audio.playClick();
    this.state = GAME_STATES.HOWTO;
    this.hud.setVisible(false);
    this.screens.showState(GAME_STATES.HOWTO);
  }

  openLevels() {
    this.audio.playClick();
    this.save = loadSave();
    this.screens.renderPhaseGrid(this.save, (num) => this.startSoloPhase(num));
    this.state = GAME_STATES.LEVELS;
    this.hud.setVisible(false);
    this.screens.showState(GAME_STATES.LEVELS);
  }

  toggleSound() {
    const next = !this.save.soundEnabled;
    this.save = setSoundPreference(next);
    this.audio.setEnabled(next);
    this.hud.setSoundIcon(next);
    this.screens.updateMenuStats(this.save);
    if (next && (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.THREAT)) {
      this.audio.startAmbient(this.phase.level);
    }
  }

  resetProgressData() {
    this.save = resetSave();
    this.screens.updateMenuStats(this.save);
    this.screens.renderPhaseGrid(this.save, (num) => this.startSoloPhase(num));
    this.hud.showToast("Saved progress cleared.", "info", 1600);
  }

  togglePause() {
    if (this.state === GAME_STATES.PLAYING) {
      this.state = GAME_STATES.PAUSED;
      this.hud.clearToast();
      this.screens.populatePause(this.phase, this.score);
      this.screens.showState(GAME_STATES.PAUSED);
    } else if (this.state === GAME_STATES.PAUSED) {
      this.state = GAME_STATES.PLAYING;
      this.screens.showState(GAME_STATES.PLAYING);
      this.lastTime = performance.now();
    }
  }

  // ---------------- RUN STARTERS ----------------
  startFullQuest() {
    this.audio.unlock();
    this.audio.playClick();
    this.mode = "campaign";
    this.score = 0;
    this.correct = 0;
    this.wrong = 0;
    this.combo = 0;
    this.comboMult = 1;
    this.maxCombo = 1;
    this.maxLives = GAME_CONFIG.MAX_LIVES_L1;
    this.lives = this.maxLives;
    this.loadPhase(1, true);
  }

  startLevel1() {
    this.startFullQuest();
  }

  startLevel2Challenge() {
    this.audio.unlock();
    this.audio.playClick();
    this.mode = "level2_rush";
    this.score = 0;
    this.correct = 0;
    this.wrong = 0;
    this.combo = 0;
    this.comboMult = 1;
    this.maxCombo = 1;
    this.maxLives = GAME_CONFIG.MAX_LIVES_L2;
    this.lives = this.maxLives;
    this.timeLeft = GAME_CONFIG.LEVEL_2_CHALLENGE_TIME;
    this.loadPhase(11, false);
  }

  startSoloPhase(phaseNum) {
    this.audio.unlock();
    this.audio.playClick();
    this.mode = "solo_phase";
    this.score = 0;
    this.correct = 0;
    this.wrong = 0;
    this.combo = 0;
    this.comboMult = 1;
    this.maxCombo = 1;
    const p = getPhaseByNumber(phaseNum);
    this.maxLives = p.level >= 2 ? GAME_CONFIG.MAX_LIVES_L2 : GAME_CONFIG.MAX_LIVES_L1;
    this.lives = this.maxLives;
    this.loadPhase(p.phase, true);
  }

  restartCurrent() {
    if (this.mode === "level2_rush") {
      this.startLevel2Challenge();
    } else if (this.mode === "solo_phase") {
      this.startSoloPhase(this.phase.phase);
    } else {
      this.startFullQuest();
    }
  }

  proceedNextAfterComplete() {
    if (this.mode === "campaign" && this.phase.phase < GAME_CONFIG.TOTAL_PHASES) {
      this.maxLives = this.phase.phase + 1 >= 11 ? GAME_CONFIG.MAX_LIVES_L2 : GAME_CONFIG.MAX_LIVES_L1;
      this.lives = Math.min(this.maxLives, Math.max(this.lives, 3));
      this.loadPhase(this.phase.phase + 1, true);
    } else if (this.mode === "solo_phase" && this.phase.phase < GAME_CONFIG.TOTAL_PHASES) {
      this.startSoloPhase(this.phase.phase + 1);
    } else {
      this.startLevel2Challenge();
    }
  }

  loadPhase(phaseNum, resetTimer = true) {
    this.phase = getPhaseByNumber(phaseNum);
    this.phaseIndex = this.phase.phase - 1;
    this.phaseCorrect = 0;
    this.phaseWrong = 0;
    this.phaseClearedCards = 0;
    this.bossHp = this.phase.isBoss ? this.phase.bossHp : 0;
    this.cards = [];
    this.hazards = [];
    this.powerups = [];
    this.particles.clear();
    this.hero.reset(this.width, this.height);
    this.lockedCardId = null;
    this.slowMoTimer = 0;
    this.challengesTriggered = 0;
    this.nextChallengeThreshold = this.phase.challengeCount > 0 ? Math.max(2, Math.floor(this.phase.cardsToClear / (this.phase.challengeCount + 1))) : 999;

    if (resetTimer) {
      if (this.mode === "campaign" && this.phase.level === 1 && this.phase.phase === 1) {
        this.timeLeft = GAME_CONFIG.LEVEL_1_RUN_TIME;
      } else if (this.mode === "campaign" && this.phase.phase === 11) {
        this.timeLeft = GAME_CONFIG.LEVEL_2_CHALLENGE_TIME;
      } else {
        this.timeLeft = this.phase.soloTime;
      }
    } else if (this.mode === "level2_rush") {
      // keep 60-second challenge timer running!
    }

    this.bg.setAccent(this.phase.accent);
    this.spawner.configureForPhase(this.phase);
    this.state = GAME_STATES.PLAYING;
    this.screens.showState(GAME_STATES.PLAYING);
    this.hud.setVisible(true);
    this.hud.showPhaseBanner(this.phase);
    this.audio.stopAmbient();
    this.audio.startAmbient(this.phase.level);
  }

  // ---------------- PLAYER ACTIONS ----------------
  getTargetedCard() {
    if (this.lockedCardId !== null) {
      const found = this.cards.find((c) => c.id === this.lockedCardId && !c.resolved);
      if (found) return found;
      this.lockedCardId = null;
    }
    return findNearestCard(this.hero, this.cards);
  }

  handleCanvasTap(x, y) {
    if (this.state !== GAME_STATES.PLAYING) return false;
    for (const c of this.cards) {
      if (c.resolved) continue;
      const r = c.getRect();
      if (pointInRect(x, y, r.x - 10, r.y - 10, r.w + 20, r.h + 20)) {
        this.lockedCardId = c.id;
        this.audio.playClick();
        this.particles.shockwave(c.x, c.y, "#00f0ff", 68);
        return true;
      }
    }
    return false;
  }

  handlePulse() {
    if (this.state !== GAME_STATES.PLAYING) return;
    if (!this.hero.triggerPulse()) return;
    this.audio.playPulse();
    this.particles.shockwave(this.hero.x, this.hero.y, "#9d4edd", 95);

    // Pulse pushes back / destroys very close malware mines & re-locks nearest card!
    for (const h of this.hazards) {
      if (h.type === "mine" || h.type === "seeker") {
        const d = Math.hypot(h.x - this.hero.x, h.y - this.hero.y);
        if (d < 120) {
          h.dead = true;
          this.particles.burst(h.x, h.y, "#ff3366", 14, 180);
          this.particles.floatText(h.x, h.y, "EMP +40", "#00f0ff", 14);
          this.score += 40;
        }
      }
    }

    const nearest = findNearestCard(this.hero, this.cards);
    if (nearest) {
      this.lockedCardId = nearest.id;
      this.particles.beam(this.hero.x, this.hero.y - 18, nearest.x, nearest.y + nearest.h * 0.5, "#00f0ff", 4);
    }
  }

  handleClassify(playerSaysSafe) {
    if (this.state !== GAME_STATES.PLAYING) return;
    const card = this.getTargetedCard();
    if (!card) {
      this.hud.showToast("Wait for a behavior node to appear!", "info", 1200);
      return;
    }

    card.resolved = true;
    const isCorrect = card.data.safe === Boolean(playerSaysSafe);
    const beamColor = playerSaysSafe ? "#00f5a0" : "#ff3366";
    this.particles.beam(this.hero.x, this.hero.y - 20, card.x, card.y, beamColor, 6);

    if (isCorrect) {
      this.onCorrectBehavior(card, playerSaysSafe);
    } else {
      this.onWrongBehavior(card);
    }
  }

  onCorrectBehavior(card, wasSafe) {
    this.correct += 1;
    this.phaseCorrect += 1;
    this.phaseClearedCards += 1;
    this.combo += 1;
    this.comboMult = Math.min(GAME_CONFIG.MAX_COMBO_MULT, 1 + Math.floor(this.combo / 3));
    this.maxCombo = Math.max(this.maxCombo, this.comboMult);

    const floorY = this.getFloorY();
    const speedRatio = Math.max(0, Math.min(1, 1 - (card.y - 30) / Math.max(120, floorY)));
    const pts = Math.round((GAME_CONFIG.BASE_CARD_POINTS + speedRatio * GAME_CONFIG.SPEED_BONUS_MAX) * this.comboMult);
    this.score += pts;

    const popY = Math.max(185, card.y);
    if (wasSafe) {
      this.audio.playSafeCorrect(this.comboMult);
      this.hero.triggerShieldFlash();
      this.hud.flashShield();
      this.particles.burst(card.x, card.y, "#00f5a0", 22, 230, 4);
      this.particles.shockwave(card.x, card.y, "#00f5a0", 96);
      this.particles.floatText(card.x, popY, `SAFE +${pts}`, "#00f5a0", 19);
    } else {
      this.audio.playUnsafeDestroy(this.comboMult);
      this.particles.burst(card.x, card.y, "#ff3366", 26, 260, 4.2);
      this.particles.shockwave(card.x, card.y, "#ffb703", 104);
      this.particles.floatText(card.x, popY, `BLOCKED +${pts}`, "#ffb703", 19);
    }

    if (this.phase.isBoss) {
      this.bossHp = Math.max(0, this.bossHp - 1);
    }

    if (this.combo % 4 === 0) {
      this.hud.showToast(`🔥 ${this.combo} STREAK! Multiplier x${this.comboMult}`, "good", 1600);
    }

    this.checkThreatChallengeTrigger();
    this.checkPhaseCompletion();
  }

  onWrongBehavior(card, missed = false) {
    this.wrong += 1;
    this.phaseWrong += 1;
    this.combo = 0;
    this.comboMult = 1;
    this.lives -= 1;
    this.screenShake = 0.28;
    this.hero.triggerHit();
    this.hud.flashDamage();
    this.audio.playWrong();
    this.particles.burst(card.x, card.y, "#ff3366", 22, 220, 4);
    this.particles.floatText(
      card.x,
      Math.max(185, card.y),
      missed ? "BREACH! -1 ♥" : "WRONG! -1 ♥",
      "#ff3366",
      20
    );
    this.hud.showToast(`💡 ${card.data.tip}`, "bad", 2900);

    if (this.lives <= 0) {
      this.triggerGameOver(missed ? "Too many cyber threats slipped past your firewall!" : "Your cyber shield collapsed from repeated errors.");
    }
  }

  onHazardHit(h) {
    if (this.hero.invuln > 0) return;
    h.dead = true;
    this.lives -= 1;
    this.wrong += 1; // counts as defense error on hard mode
    this.combo = 0;
    this.comboMult = 1;
    this.screenShake = 0.34;
    this.hero.triggerHit();
    this.hud.flashDamage();
    this.audio.playWrong();
    this.particles.burst(this.hero.x, this.hero.y, "#ff3366", 28, 250, 4.5);
    this.particles.floatText(this.hero.x, this.hero.y - 24, "HAZARD HIT! -1 ♥", "#ff3366", 20);
    this.hud.showToast("⚠ Cyber hazard impact! Dodge with A/D or Arrow keys.", "bad", 2200);

    if (this.lives <= 0) {
      this.triggerGameOver("Overwhelmed by cyber arena hazards!");
    }
  }

  // ---------------- INTERACTIVE THREAT CHALLENGES ----------------
  checkThreatChallengeTrigger() {
    if (this.challengesTriggered >= this.phase.challengeCount) return;
    if (this.phaseClearedCards < this.nextChallengeThreshold) return;
    if (this.state !== GAME_STATES.PLAYING) return;

    const poolIds = this.phase.challengePool || THREAT_CHALLENGES.map((c) => c.id);
    const available = THREAT_CHALLENGES.filter(
      (c) => poolIds.includes(c.id) && !this.usedChallengeIds.has(c.id)
    );
    const source = available.length > 0 ? available : THREAT_CHALLENGES.filter((c) => poolIds.includes(c.id));
    const picked = source[Math.floor(Math.random() * source.length)] || THREAT_CHALLENGES[0];

    this.usedChallengeIds.add(picked.id);
    this.activeChallenge = picked;
    this.challengeTimeLeft = picked.timeLimit;
    this.challengesTriggered += 1;
    this.nextChallengeThreshold += Math.max(3, Math.floor(this.phase.cardsToClear / (this.phase.challengeCount + 1)));

    this.audio.playThreatAlert();
    this.state = GAME_STATES.THREAT;
    this.screens.openThreatModal(picked, (choice, ch) => this.resolveThreatChallenge(choice, ch));
  }

  resolveThreatChallenge(choice, challenge) {
    if (this.state !== GAME_STATES.THREAT) return;
    const isCorrect = Boolean(choice && choice.correct);
    this.activeChallenge = null;
    this.state = GAME_STATES.PLAYING;
    this.screens.showState(GAME_STATES.PLAYING);
    this.lastTime = performance.now();

    if (isCorrect) {
      this.correct += 1;
      this.phaseCorrect += 1;
      this.score += GAME_CONFIG.CHALLENGE_POINTS;
      this.audio.playSafeCorrect(3);
      this.hud.flashShield();
      this.particles.shockwave(this.width * 0.5, this.height * 0.5, "#00f5a0", 220);
      // Clear hazards on successful threat neutralization!
      this.hazards = [];
      this.hud.showToast(`🛡️ THREAT NEUTRALIZED +${GAME_CONFIG.CHALLENGE_POINTS}! ${challenge.tip}`, "good", 2700);
    } else {
      this.wrong += 1;
      this.phaseWrong += 1;
      this.lives -= 1;
      this.combo = 0;
      this.comboMult = 1;
      this.screenShake = 0.3;
      this.hud.flashDamage();
      this.audio.playWrong();
      this.hud.showToast(`⚠ BREACH! ${challenge.tip}`, "bad", 3000);
      if (this.lives <= 0) {
        this.triggerGameOver("Failed to stop an active cyber attack pop-up!");
        return;
      }
    }

    this.checkPhaseCompletion();
  }

  // ---------------- PROGRESSION / WIN / LOSE ----------------
  checkPhaseCompletion() {
    if (this.state !== GAME_STATES.PLAYING) return;
    const done = this.phase.isBoss
      ? this.bossHp <= 0
      : this.phaseClearedCards >= this.phase.cardsToClear;

    if (!done) return;

    const acc = computeAccuracy(this.correct, this.wrong);
    this.score += GAME_CONFIG.PHASE_CLEAR_BONUS;
    this.save = recordPhaseClear(this.phase.phase, Math.floor(this.score), acc, this.phase.targetAccuracy);

    // Phase 24 Boss Defeated -> Final Victory!
    if (this.phase.isBoss) {
      if (acc >= this.phase.targetAccuracy) {
        this.score += GAME_CONFIG.BOSS_DEFEAT_BONUS;
        this.triggerVictory();
      } else {
        this.triggerGameOver(`Boss defeated, but accuracy (${acc}%) was below required ${this.phase.targetAccuracy}%.`);
      }
      return;
    }

    // Level 2 Rush auto-advances across Phases 11..24 on the 60s timer!
    if (this.mode === "level2_rush") {
      if (this.phase.phase < GAME_CONFIG.TOTAL_PHASES) {
        this.audio.playPhaseClear();
        this.hud.showToast(`✅ PHASE ${this.phase.code} CLEARED! Advancing...`, "good", 1600);
        this.loadPhase(this.phase.phase + 1, false);
      } else {
        if (acc >= GAME_CONFIG.LEVEL_2_TARGET_ACCURACY) this.triggerVictory();
        else this.triggerGameOver(`Level 2 accuracy ${acc}% is below ${GAME_CONFIG.LEVEL_2_TARGET_ACCURACY}%.`);
      }
      return;
    }

    // Level 1 Milestone (Phase 10 completed)
    if (this.mode === "campaign" && this.phase.phase === GAME_CONFIG.LEVEL_1_LAST_PHASE) {
      if (acc >= GAME_CONFIG.LEVEL_1_TARGET_ACCURACY) {
        this.audio.playPhaseClear();
        this.state = GAME_STATES.LEVEL_COMPLETE;
        this.hud.setVisible(false);
        this.screens.populateLevelComplete({
          title: "Level 1 Completed!",
          subtitle: "Training Secured! Enter Level 2 — Advanced Cyber Threat Arena.",
          score: this.score,
          accuracy: acc,
          correct: this.correct,
          wrong: this.wrong,
          nextLabel: "🔥 Launch Level 2 (Phase 11)",
        });
        this.screens.showState(GAME_STATES.LEVEL_COMPLETE);
      } else {
        this.triggerGameOver(`Level 1 requires at least ${GAME_CONFIG.LEVEL_1_TARGET_ACCURACY}% accuracy (yours: ${acc}%).`);
      }
      return;
    }

    // Solo Phase Complete screen
    if (this.mode === "solo_phase") {
      if (acc >= this.phase.targetAccuracy) {
        this.audio.playPhaseClear();
        this.state = GAME_STATES.LEVEL_COMPLETE;
        this.hud.setVisible(false);
        this.screens.populateLevelComplete({
          title: `Phase ${this.phase.code} Cleared!`,
          subtitle: `${this.phase.name} secured with ${acc}% accuracy.`,
          score: this.score,
          accuracy: acc,
          correct: this.correct,
          wrong: this.wrong,
          nextLabel: this.phase.phase < GAME_CONFIG.TOTAL_PHASES ? `▶ Phase ${String(this.phase.phase + 1).padStart(2, "0")}` : "🔥 Arena Rush",
        });
        this.screens.showState(GAME_STATES.LEVEL_COMPLETE);
      } else {
        this.triggerGameOver(`Phase ${this.phase.code} requires ${this.phase.targetAccuracy}% accuracy (yours: ${acc}%).`);
      }
      return;
    }

    // Smooth auto-transition through phases in Campaign mode!
    this.audio.playPhaseClear();
    this.score += 100;
    this.loadPhase(this.phase.phase + 1, true);
  }

  triggerGameOver(reason) {
    this.audio.stopAmbient();
    this.audio.playGameOver();
    const acc = computeAccuracy(this.correct, this.wrong);
    this.save = recordRunStats(Math.floor(this.score), acc, this.correct, this.wrong, false);
    this.state = GAME_STATES.GAME_OVER;
    this.hud.setVisible(false);
    this.screens.populateGameOver({
      reason,
      score: this.score,
      accuracy: acc,
      correct: this.correct,
      phaseNum: this.phase.phase,
    });
    this.screens.showState(GAME_STATES.GAME_OVER);
  }

  triggerVictory() {
    this.audio.stopAmbient();
    this.audio.playVictory();
    const acc = computeAccuracy(this.correct, this.wrong);
    this.save = recordRunStats(Math.floor(this.score), acc, this.correct, this.wrong, true);
    this.state = GAME_STATES.VICTORY;
    this.hud.setVisible(false);
    this.screens.populateVictory(
      { score: this.score, accuracy: acc, maxCombo: this.maxCombo },
      this.save.bestScore
    );
    this.screens.showState(GAME_STATES.VICTORY);
  }

  // ---------------- UPDATE LOOP ----------------
  update(dt) {
    const bgIntensity =
      this.state === GAME_STATES.PLAYING ? (this.phase.level >= 2 ? 1.55 : 1.15) : 0.75;
    this.bg.update(dt, bgIntensity);

    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 1.4);

    if (this.state === GAME_STATES.THREAT) {
      this.challengeTimeLeft -= dt;
      if (this.activeChallenge) {
        this.screens.updateThreatTimer(this.challengeTimeLeft / this.activeChallenge.timeLimit);
      }
      if (this.challengeTimeLeft <= 0 && this.activeChallenge) {
        this.resolveThreatChallenge({ correct: false }, this.activeChallenge);
      }
      this.particles.update(dt * 0.25);
      return;
    }

    if (this.state !== GAME_STATES.PLAYING) {
      this.particles.update(dt * 0.4);
      return;
    }

    // Countdown timer
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      const acc = computeAccuracy(this.correct, this.wrong);
      const req = this.phase.level >= 2 ? GAME_CONFIG.LEVEL_2_TARGET_ACCURACY : GAME_CONFIG.LEVEL_1_TARGET_ACCURACY;
      if (this.mode === "level2_rush" && acc >= req && this.phaseClearedCards >= 4) {
        this.triggerVictory();
      } else {
        this.triggerGameOver("Time ran out before securing the sector!");
      }
      return;
    }

    // Slow-motion overclock power-up factor
    if (this.slowMoTimer > 0) this.slowMoTimer = Math.max(0, this.slowMoTimer - dt);
    const slowFactor = this.slowMoTimer > 0 ? 0.5 : 1;

    // Hero movement
    const axis = this.input ? this.input.getAxis() : { x: 0, y: 0, dash: false, pointerTargetX: null };
    this.hero.update(dt, axis, this.width, this.particles);

    // Spawn wave objects
    const spawned = this.spawner.update(dt, this.phase, this, this.width, this.height);
    this.cards.push(...spawned.cards);
    this.hazards.push(...spawned.hazards);
    this.powerups.push(...spawned.powerups);

    // Update behavior cards & floor breach check
    const floorY = this.getFloorY();
    const target = this.getTargetedCard();
    for (const c of this.cards) {
      if (c.resolved) continue;
      c.targeted = Boolean(target && c.id === target.id);
      c.update(dt, this.width, slowFactor);
      if (c.y + c.h * 0.5 >= floorY) {
        c.resolved = true;
        this.onWrongBehavior(c, true);
        if (this.state !== GAME_STATES.PLAYING) return;
      }
    }
    this.cards = this.cards.filter((c) => !c.resolved);

    // Update hazards & hero collisions
    for (const h of this.hazards) {
      h.update(dt, this.width, this.height, this.hero, slowFactor);
      if (h.dead) continue;

      if (h.type === "laser") {
        if (h.isLethalLaser()) {
          const hit = circleRectOverlap(
            this.hero.x,
            this.hero.y,
            this.hero.r * 0.78,
            h.x - h.width * 0.5,
            0,
            h.width,
            this.height
          );
          if (hit) this.onHazardHit(h);
        }
      } else {
        if (circleOverlap({ x: this.hero.x, y: this.hero.y, r: this.hero.r * 0.78 }, h)) {
          this.onHazardHit(h);
        } else if (!h.grazed) {
          const distToHero = Math.hypot(h.x - this.hero.x, h.y - this.hero.y);
          if (distToHero < this.hero.r + h.r + 18) {
            h.grazed = true;
            this.score += GAME_CONFIG.GRAZE_BONUS;
            this.particles.floatText(this.hero.x, this.hero.y - 32, `DODGE +${GAME_CONFIG.GRAZE_BONUS}`, "#38bdf8", 12);
          }
        }
      }
      if (this.state !== GAME_STATES.PLAYING) return;
    }
    this.hazards = this.hazards.filter((h) => !h.dead);

    // Update power-ups
    for (const p of this.powerups) {
      p.update(dt, this.height);
      if (circleOverlap({ x: this.hero.x, y: this.hero.y, r: this.hero.r + 6 }, p)) {
        p.dead = true;
        this.audio.playShieldPickup();
        this.hero.triggerShieldFlash();
        this.particles.burst(p.x, p.y, "#00f5a0", 16, 180);
        if (p.type === "shield" && this.lives < this.maxLives) {
          this.lives += 1;
          this.particles.floatText(p.x, p.y, "+1 SHIELD ♥", "#00f5a0", 16);
        } else {
          this.slowMoTimer = 4.5;
          this.particles.floatText(p.x, p.y, "OVERCLOCK SLOW!", "#00f0ff", 16);
        }
      }
    }
    this.powerups = this.powerups.filter((p) => !p.dead);

    // Update particles
    this.particles.update(dt);

    // Push telemetry to HUD
    const acc = computeAccuracy(this.correct, this.wrong);
    const prog = this.phase.isBoss
      ? 1 - this.bossHp / this.phase.bossHp
      : this.phaseClearedCards / this.phase.cardsToClear;

    this.hud.update({
      score: this.score,
      phase: this.phase,
      correct: this.correct,
      wrong: this.wrong,
      timeLeft: this.timeLeft,
      comboMult: this.comboMult,
      lives: this.lives,
      maxLives: this.maxLives,
      accuracy: acc,
      targetAccuracy: this.phase.targetAccuracy,
      progress: prog,
      bossHp: this.bossHp,
      activeCard: this.getTargetedCard(),
    });
  }

  // ---------------- RENDER LOOP ----------------
  render() {
    const ctx = this.ctx;
    ctx.save();

    if (this.screenShake > 0) {
      const mag = this.screenShake * 14;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // 1. Cyber background arena
    this.bg.render(ctx, this.width, this.height, this.phase.level, Boolean(this.phase.isBoss));

    if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.PAUSED || this.state === GAME_STATES.THREAT) {
      const floorY = this.getFloorY();

      // Slow-mo aura tint
      if (this.slowMoTimer > 0) {
        ctx.fillStyle = "rgba(0, 240, 255, 0.06)";
        ctx.fillRect(0, 0, this.width, this.height);
      }

      // Draw targeting laser line from hero to locked behavior card
      const target = this.getTargetedCard();
      if (target && !target.resolved) {
        ctx.save();
        ctx.strokeStyle = "rgba(0, 240, 255, 0.42)";
        ctx.setLineDash([7, 7]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.hero.x, this.hero.y - 20);
        ctx.lineTo(target.x, target.y + target.h * 0.5);
        ctx.stroke();
        ctx.restore();
      }

      // Hazards
      for (const h of this.hazards) h.render(ctx, this.height);

      // Power-ups
      for (const p of this.powerups) p.render(ctx);

      // Behavior cards
      for (const c of this.cards) c.render(ctx, floorY, this.phase.showHints);

      // Hero avatar
      this.hero.render(ctx);
    } else {
      // Ambient idle hero hovering on Menu screen for rich life
      const idleBob = Math.sin(performance.now() * 0.0028) * 10;
      const savedX = this.hero.x;
      const savedY = this.hero.y;
      this.hero.x = this.width * 0.5;
      this.hero.y = this.height * 0.84 + idleBob;
      this.hero.render(ctx);
      this.hero.x = savedX;
      this.hero.y = savedY;
    }

    // FX always on top
    this.particles.render(ctx);
    ctx.restore();
  }
}
