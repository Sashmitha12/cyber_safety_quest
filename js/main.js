/* ==========================================================
   CYBER SAFETY QUEST (G0400) — Entry Point & Event Wiring
   ========================================================== */

import { AudioEngine } from "./audio.js";
import { GameEngine } from "./engine.js";
import { loadSave } from "./storage.js";
import { InputManager } from "./systems/input.js";
import { HudController } from "./ui/hudController.js";
import { ScreenController } from "./ui/screenController.js";

function bootstrap() {
  const canvas = document.getElementById("arena-canvas");
  if (!canvas) throw new Error("Canvas #arena-canvas missing.");

  const initialSave = loadSave();
  const audio = new AudioEngine(initialSave.soundEnabled);
  const hud = new HudController();
  const screens = new ScreenController();
  const engine = new GameEngine(canvas, audio, hud, screens);

  const input = new InputManager(canvas, {
    onPulse: () => engine.handlePulse(),
    onClassify: (isSafe) => engine.handleClassify(isSafe),
    onPauseToggle: () => engine.togglePause(),
    onMuteToggle: () => engine.toggleSound(),
    onCanvasTap: (x, y) => engine.handleCanvasTap(x, y),
  });
  engine.attachInput(input);

  // Responsive DPR canvas resizing
  const handleResize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    engine.resize(window.innerWidth, window.innerHeight, dpr);
  };
  handleResize();
  window.addEventListener("resize", handleResize);

  // ---- Menu & Navigation Wiring ----
  const bind = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", fn);
  };

  bind("btn-play", () => engine.startFullQuest());
  bind("btn-quick-l2", () => engine.startLevel2Challenge());
  bind("btn-levels", () => engine.openLevels());
  bind("btn-howto", () => engine.openHowTo());
  bind("btn-menu-sound", () => engine.toggleSound());

  // How to Play
  bind("btn-howto-close", () => engine.goToMenu());
  bind("btn-howto-back", () => engine.goToMenu());
  bind("btn-howto-play", () => engine.startFullQuest());

  // Level & 24-Phase Select
  bind("btn-levels-close", () => engine.goToMenu());
  bind("btn-levels-back", () => engine.goToMenu());
  bind("btn-start-level1", () => engine.startLevel1());
  bind("btn-start-level2", () => engine.startLevel2Challenge());
  bind("btn-reset-progress", () => engine.resetProgressData());

  // HUD buttons
  bind("btn-hud-sound", () => engine.toggleSound());
  bind("btn-hud-pause", () => engine.togglePause());

  // Pause overlay
  bind("btn-resume", () => engine.togglePause());
  bind("btn-pause-restart", () => engine.restartCurrent());
  bind("btn-pause-levels", () => engine.openLevels());
  bind("btn-pause-menu", () => engine.goToMenu());

  // Level Completed overlay
  bind("btn-lc-next", () => engine.proceedNextAfterComplete());
  bind("btn-lc-restart", () => engine.restartCurrent());
  bind("btn-lc-menu", () => engine.goToMenu());

  // Game Over overlay
  bind("btn-go-restart", () => engine.restartCurrent());
  bind("btn-go-levels", () => engine.openLevels());
  bind("btn-go-menu", () => engine.goToMenu());

  // Victory overlay
  bind("btn-vic-replay", () => engine.startFullQuest());
  bind("btn-vic-levels", () => engine.openLevels());
  bind("btn-vic-menu", () => engine.goToMenu());

  // SAFE / UNSAFE Classification buttons
  bind("btn-answer-safe", () => engine.handleClassify(true));
  bind("btn-answer-unsafe", () => engine.handleClassify(false));
  bind("btn-touch-pulse", () => engine.handlePulse());

  // Mobile Touch Hold Controls (Left / Right)
  const bindHold = (id, dir) => {
    const el = document.getElementById(id);
    if (!el) return;
    const down = (e) => {
      e.preventDefault();
      el.classList.add("pressed");
      input.setTouchMove(dir, true);
    };
    const up = (e) => {
      e.preventDefault();
      el.classList.remove("pressed");
      input.setTouchMove(dir, false);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointerleave", up);
    el.addEventListener("pointercancel", up);
  };
  bindHold("btn-touch-left", "left");
  bindHold("btn-touch-right", "right");

  // Unlock Web Audio on first user gesture anywhere
  window.addEventListener("pointerdown", () => audio.unlock(), { once: true });
  window.addEventListener("keydown", () => audio.unlock(), { once: true });

  // Start rendering loop
  engine.startLoop();

  // Expose minimal debug hook for inspection/QA without affecting gameplay
  window.__CSQ__ = {
    getState: () => engine.state,
    getPhase: () => engine.phase.phase,
    getScore: () => engine.score,
    getLives: () => engine.lives,
    getAccuracy: () =>
      engine.correct + engine.wrong === 0
        ? 100
        : Math.round((engine.correct / (engine.correct + engine.wrong)) * 100),
  };
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}
