/* ==========================================================
   CYBER SAFETY QUEST — Phase-Aware Wave Spawner & Director
   Handles anti-overlap lanes, card decks, hazards & power-ups
   ========================================================== */

import { getBehaviorsByCategory } from "../data/behaviors.js";
import { BehaviorCard } from "../entities/behaviorCard.js";
import { Hazard, PowerUp } from "../entities/hazard.js";

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export class WaveSpawner {
  constructor() {
    this.deck = [];
    this.cardTimer = 0.6;
    this.hazardTimer = 1.6;
    this.powerupTimer = 11;
    this.lastBehaviorId = null;
  }

  configureForPhase(phase) {
    const pool = getBehaviorsByCategory(phase.categories);
    this.deck = shuffle(pool);
    this.cardTimer = 0.55;
    this.hazardTimer = Math.max(0.9, 2.2 - phase.hazardRate * 1.15);
    this.powerupTimer = 10 + Math.random() * 6;
  }

  drawBehavior(phase) {
    if (this.deck.length === 0) {
      this.deck = shuffle(getBehaviorsByCategory(phase.categories));
    }
    let candidate = this.deck.pop();
    if (candidate && candidate.id === this.lastBehaviorId && this.deck.length > 0) {
      const alt = this.deck.pop();
      this.deck.unshift(candidate);
      candidate = alt;
    }
    this.lastBehaviorId = candidate.id;
    return candidate;
  }

  pickNonOverlappingX(arenaWidth, cardW, activeCards) {
    const minX = cardW * 0.5 + 18;
    const maxX = Math.max(minX + 10, arenaWidth - cardW * 0.5 - 18);
    let bestX = minX + Math.random() * (maxX - minX);
    let bestDist = -1;

    for (let attempt = 0; attempt < 10; attempt++) {
      const x = minX + Math.random() * (maxX - minX);
      let nearest = Infinity;
      for (const c of activeCards) {
        if (c.resolved || c.y > 260) continue;
        nearest = Math.min(nearest, Math.abs(c.x - x));
      }
      if (nearest > bestDist) {
        bestDist = nearest;
        bestX = x;
      }
      if (nearest >= cardW * 1.05) break;
    }
    return bestX;
  }

  update(dt, phase, state, width, height) {
    const spawned = { cards: [], hazards: [], powerups: [] };

    // Behavior cards
    this.cardTimer -= dt;
    const activeCount = state.cards.filter((c) => !c.resolved).length;
    if (this.cardTimer <= 0 && activeCount < phase.maxConcurrent) {
      const data = this.drawBehavior(phase);
      const cardW = width < 520 ? Math.min(182, width - 48) : 210;
      const cardH = 74;
      const x = this.pickNonOverlappingX(width, cardW, state.cards);
      const speedJitter = 0.92 + Math.random() * 0.18;
      const driftAmp = phase.level >= 2 ? 16 + Math.min(28, (phase.phase - 10) * 2.4) : 0;
      const spawnY = width < 780 ? 152 : 162;
      spawned.cards.push(new BehaviorCard(data, x, spawnY, phase.cardSpeed * speedJitter, cardW, cardH, driftAmp));
      this.cardTimer = phase.spawnInterval * (0.86 + Math.random() * 0.28);
    }

    // Competing cyber hazards
    if (phase.hazardRate > 0 && phase.hazardTypes.length > 0) {
      this.hazardTimer -= dt;
      if (this.hazardTimer <= 0) {
        const type = phase.hazardTypes[Math.floor(Math.random() * phase.hazardTypes.length)];
        const speedScale = 0.92 + (phase.phase - 1) * 0.032;
        spawned.hazards.push(new Hazard(type, width, height, speedScale, state.hero.x));
        const baseInterval = Math.max(0.95, 3.05 - phase.hazardRate * 2.1);
        this.hazardTimer = baseInterval * (0.8 + Math.random() * 0.45);
      }
    }

    // Occasional shield / overclock power-ups
    this.powerupTimer -= dt;
    if (this.powerupTimer <= 0) {
      const needsLife = state.lives < state.maxLives;
      const type = needsLife && Math.random() < 0.65 ? "shield" : "slow";
      const x = 50 + Math.random() * Math.max(60, width - 100);
      spawned.powerups.push(new PowerUp(type, x));
      this.powerupTimer = 14 + Math.random() * 7;
    }

    return spawned;
  }
}
