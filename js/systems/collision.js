/* ==========================================================
   CYBER SAFETY QUEST — Collision Detection & Hitbox Helpers
   ========================================================== */

export function dist(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.hypot(dx, dy);
}

export function circleOverlap(a, b) {
  const d = dist(a.x, a.y, b.x, b.y);
  return d < a.r + b.r;
}

export function circleRectOverlap(cx, cy, cr, rx, ry, rw, rh) {
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < cr * cr;
}

export function pointInRect(px, py, rx, ry, rw, rh) {
  return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
}

export function findNearestCard(hero, cards) {
  let best = null;
  let bestScore = Infinity;
  for (const c of cards) {
    if (c.resolved) continue;
    const dx = Math.abs(c.x - hero.x);
    const dy = Math.max(0, hero.y - c.y);
    // Favor cards directly aligned above the hero AND closer to the defense floor
    const score = dx * 1.15 + dy * 0.42;
    if (score < bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return best;
}
