/* ==========================================================
   CYBER SAFETY QUEST (G0400) — Configuration & Tuning
   ========================================================== */

export const GAME_CONFIG = Object.freeze({
  GAME_ID: "G0400",
  TITLE: "CYBER SAFETY QUEST",
  VICTORY_MESSAGE: "CYBER HERO UNLOCKED! YOU ARE NOW A CYBER SAFETY CHAMPION!",
  TOTAL_PHASES: 24,
  LEVEL_1_LAST_PHASE: 10,

  // Accuracy Requirements
  LEVEL_1_TARGET_ACCURACY: 70,
  LEVEL_2_TARGET_ACCURACY: 80,

  // Timers (seconds)
  LEVEL_1_RUN_TIME: 95,
  LEVEL_2_CHALLENGE_TIME: 60,
  PHASE_SOLO_BASE_TIME: 38,

  // Player Vitality
  MAX_LIVES_L1: 5,
  MAX_LIVES_L2: 4,
  INVULN_DURATION: 1.35,

  // Hero Kinematics
  HERO_BASE_SPEED: 430,
  HERO_VERTICAL_SPEED: 250,
  HERO_RADIUS: 24,
  HERO_DASH_BOOST: 1.65,
  PULSE_COOLDOWN: 0.4,

  // Scoring
  BASE_CARD_POINTS: 100,
  SPEED_BONUS_MAX: 65,
  CHALLENGE_POINTS: 260,
  PHASE_CLEAR_BONUS: 250,
  BOSS_DEFEAT_BONUS: 1200,
  MAX_COMBO_MULT: 5,
  GRAZE_BONUS: 20,

  // Fixed simulation clamp
  MAX_DT: 0.05,

  // Storage key
  STORAGE_KEY: "csq_g0400_save_v1",

  // Color palette for Canvas rendering
  COLORS: Object.freeze({
    bgTop: "#06091a",
    bgMid: "#0d1030",
    bgBottom: "#090418",
    cyan: "#00f0ff",
    blue: "#38bdf8",
    purple: "#9d4edd",
    violet: "#7c3aed",
    safe: "#00f5a0",
    unsafe: "#ff3366",
    amber: "#ffb703",
    pink: "#ff2e93",
    white: "#f8fafc",
  }),
});

export const GAME_STATES = Object.freeze({
  MENU: "MENU",
  HOWTO: "HOWTO",
  LEVELS: "LEVELS",
  PLAYING: "PLAYING",
  THREAT: "THREAT",
  PAUSED: "PAUSED",
  LEVEL_COMPLETE: "LEVEL_COMPLETE",
  GAME_OVER: "GAME_OVER",
  VICTORY: "VICTORY",
});
