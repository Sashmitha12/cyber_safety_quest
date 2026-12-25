import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { GAME_CONFIG, GAME_STATES } from "../js/config.js";
import { BEHAVIORS, getBehaviorsByCategory } from "../js/data/behaviors.js";
import { THREAT_CHALLENGES } from "../js/data/challenges.js";
import { PHASES, getPhaseByNumber } from "../js/data/phases.js";
import { circleOverlap, circleRectOverlap, findNearestCard, pointInRect } from "../js/systems/collision.js";
import { calculateStars } from "../js/storage.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  PASS  ${name}`);
}

console.log("\nCYBER SAFETY QUEST (G0400) — Automated Test Suite\n");

test("Has 24 progressive phases spanning Level 1 (01-10) and Level 2 (11-24)", () => {
  assert.equal(PHASES.length, 24);
  assert.equal(GAME_CONFIG.TOTAL_PHASES, 24);
  PHASES.forEach((p, i) => {
    assert.equal(p.phase, i + 1, `Phase numbering mismatch at index ${i}`);
    assert.ok(p.name.length > 2);
    assert.ok(p.cardsToClear >= 5);
    assert.ok(p.cardSpeed > 0);
    if (p.phase <= 10) {
      assert.equal(p.level, 1);
      assert.equal(p.targetAccuracy, 70);
    } else {
      assert.equal(p.level, 2);
      assert.equal(p.targetAccuracy, 80);
    }
  });
  assert.equal(PHASES[23].isBoss, true);
  assert.equal(getPhaseByNumber(99).phase, 24);
  assert.equal(getPhaseByNumber(-5).phase, 1);
});

test("Phase difficulty scales upward from Phase 1 to Phase 24", () => {
  assert.ok(PHASES[23].cardSpeed > PHASES[0].cardSpeed * 2.5);
  assert.ok(PHASES[23].spawnInterval < PHASES[0].spawnInterval);
  assert.ok(PHASES[10].maxConcurrent >= 2);
  assert.ok(PHASES[23].hazardRate > PHASES[10].hazardRate);
});

test("Behavior deck has 56 unique, balanced SAFE and UNSAFE items", () => {
  assert.equal(BEHAVIORS.length, 56);
  const ids = new Set(BEHAVIORS.map((b) => b.id));
  assert.equal(ids.size, 56, "Duplicate behavior IDs found");

  const safeCount = BEHAVIORS.filter((b) => b.safe).length;
  const unsafeCount = BEHAVIORS.filter((b) => !b.safe).length;
  assert.equal(safeCount, 28);
  assert.equal(unsafeCount, 28);

  BEHAVIORS.forEach((b) => {
    assert.ok(b.text.length > 10);
    assert.ok(b.short.length > 4);
    assert.ok(b.hint.length > 6);
    assert.ok(b.tip.length > 10);
  });

  const pw = getBehaviorsByCategory(["PASSWORDS"]);
  assert.ok(pw.length >= 8);
});

test("Threat challenges each have 3 choices with exactly 1 correct answer", () => {
  assert.ok(THREAT_CHALLENGES.length >= 10);
  const ids = new Set(THREAT_CHALLENGES.map((c) => c.id));
  assert.equal(ids.size, THREAT_CHALLENGES.length);

  THREAT_CHALLENGES.forEach((ch) => {
    assert.equal(ch.choices.length, 3, `Challenge ${ch.id} must have 3 choices`);
    const correctCount = ch.choices.filter((c) => c.correct).length;
    assert.equal(correctCount, 1, `Challenge ${ch.id} must have exactly 1 correct answer`);
    assert.ok(ch.timeLimit >= 8);
  });

  // Verify every phase challengePool reference exists
  PHASES.forEach((p) => {
    if (p.challengePool) {
      p.challengePool.forEach((cid) => {
        assert.ok(ids.has(cid), `Phase ${p.phase} references missing challenge ${cid}`);
      });
    }
  });
});

test("Collision detection helpers behave accurately", () => {
  assert.equal(circleOverlap({ x: 0, y: 0, r: 10 }, { x: 15, y: 0, r: 10 }), true);
  assert.equal(circleOverlap({ x: 0, y: 0, r: 10 }, { x: 25, y: 0, r: 10 }), false);
  assert.equal(circleRectOverlap(50, 50, 12, 40, 40, 20, 20), true);
  assert.equal(circleRectOverlap(0, 0, 5, 40, 40, 20, 20), false);
  assert.equal(pointInRect(15, 15, 10, 10, 20, 20), true);
  assert.equal(pointInRect(5, 15, 10, 10, 20, 20), false);

  const hero = { x: 200, y: 500 };
  const cards = [
    { id: 1, x: 600, y: 200, resolved: false },
    { id: 2, x: 210, y: 380, resolved: false },
    { id: 3, x: 200, y: 450, resolved: true },
  ];
  assert.equal(findNearestCard(hero, cards).id, 2);
});

test("Star rating calculation and core game states match spec", () => {
  assert.equal(calculateStars(95, 70), 3);
  assert.equal(calculateStars(85, 70), 2);
  assert.equal(calculateStars(72, 70), 1);
  assert.equal(GAME_CONFIG.VICTORY_MESSAGE, "CYBER HERO UNLOCKED! YOU ARE NOW A CYBER SAFETY CHAMPION!");
  assert.equal(GAME_CONFIG.LEVEL_2_CHALLENGE_TIME, 60);
  ["MENU", "HOWTO", "LEVELS", "PLAYING", "THREAT", "PAUSED", "LEVEL_COMPLETE", "GAME_OVER", "VICTORY"].forEach((s) => {
    assert.ok(GAME_STATES[s]);
  });
});

test("All DOM element IDs wired in JS exist in index.html", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const jsFiles = [
    "js/main.js",
    "js/ui/hudController.js",
    "js/ui/screenController.js",
  ];
  const idRegex = /getElementById\("([^"]+)"\)|\bbind\("([^"]+)"|\bbindHold\("([^"]+)"/g;
  const missing = [];
  for (const rel of jsFiles) {
    const content = fs.readFileSync(path.join(root, rel), "utf8");
    let match;
    while ((match = idRegex.exec(content)) !== null) {
      const id = match[1] || match[2] || match[3];
      if (!html.includes(`id="${id}"`)) {
        missing.push(`${rel}: #${id}`);
      }
    }
  }
  assert.deepEqual(missing, [], `Missing DOM IDs in index.html: ${missing.join(", ")}`);
});

console.log(`\nAll ${passed} tests passed!\n`);
