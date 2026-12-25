/* ==========================================================
   CYBER SAFETY QUEST — Safe LocalStorage Persistence
   ========================================================== */

import { GAME_CONFIG } from "./config.js";

const DEFAULT_SAVE = {
  bestScore: 0,
  bestAccuracy: 0,
  soundEnabled: true,
  clearedPhases: {}, // { [phaseNumber]: { stars: 1..3, bestScore, bestAcc } }
  totalCorrect: 0,
  totalWrong: 0,
  victories: 0,
};

function hasStorage() {
  try {
    return typeof window !== "undefined" && Boolean(window.localStorage);
  } catch {
    return false;
  }
}

export function loadSave() {
  if (!hasStorage()) return { ...DEFAULT_SAVE, clearedPhases: {} };
  try {
    const raw = window.localStorage.getItem(GAME_CONFIG.STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE, clearedPhases: {} };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      clearedPhases: parsed && typeof parsed.clearedPhases === "object" ? parsed.clearedPhases : {},
    };
  } catch {
    return { ...DEFAULT_SAVE, clearedPhases: {} };
  }
}

export function writeSave(save) {
  if (!hasStorage()) return false;
  try {
    window.localStorage.setItem(GAME_CONFIG.STORAGE_KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}

export function calculateStars(accuracy, target) {
  if (accuracy >= Math.max(92, target + 12)) return 3;
  if (accuracy >= Math.max(82, target + 5)) return 2;
  return 1;
}

export function recordPhaseClear(phaseNum, score, accuracy, target) {
  const save = loadSave();
  const prev = save.clearedPhases[phaseNum] || { stars: 0, bestScore: 0, bestAcc: 0 };
  const stars = calculateStars(accuracy, target);
  save.clearedPhases[phaseNum] = {
    stars: Math.max(prev.stars, stars),
    bestScore: Math.max(prev.bestScore, score),
    bestAcc: Math.max(prev.bestAcc, accuracy),
  };
  save.bestScore = Math.max(save.bestScore, score);
  save.bestAccuracy = Math.max(save.bestAccuracy, accuracy);
  writeSave(save);
  return save;
}

export function recordRunStats(score, accuracy, correct, wrong, isVictory = false) {
  const save = loadSave();
  save.bestScore = Math.max(save.bestScore, score);
  save.bestAccuracy = Math.max(save.bestAccuracy, accuracy);
  save.totalCorrect += Math.max(0, correct);
  save.totalWrong += Math.max(0, wrong);
  if (isVictory) save.victories += 1;
  writeSave(save);
  return save;
}

export function setSoundPreference(enabled) {
  const save = loadSave();
  save.soundEnabled = Boolean(enabled);
  writeSave(save);
  return save;
}

export function resetSave() {
  const fresh = { ...DEFAULT_SAVE, clearedPhases: {} };
  writeSave(fresh);
  return fresh;
}
