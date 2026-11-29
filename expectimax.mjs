/**
 * Minimal zero-dependency 2048 slide engine + Expectimax evaluator (MIT).
 * Used to verify the 12 endgame & dead-board rescue drills in drills.json.
 */

const SNAKE_WEIGHTS = [
  1, 2, 4, 8,
  64, 32, 16, 12,
  128, 256, 512, 1024,
  16384, 8192, 4096, 2048,
];

export const DIRS = ["left", "down", "right", "up"];

export function slide(grid, dir) {
  const next = new Array(16).fill(0);
  let gained = 0;
  for (let line = 0; line < 4; line++) {
    const vals = [];
    for (let pos = 0; pos < 4; pos++) {
      const idx =
        dir === "left" ? line * 4 + pos :
        dir === "right" ? line * 4 + (3 - pos) :
        dir === "up" ? pos * 4 + line :
        (3 - pos) * 4 + line;
      if (grid[idx] > 0) vals.push(grid[idx]);
    }
    const merged = [];
    for (let i = 0; i < vals.length; i++) {
      if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
        const v = vals[i] * 2;
        merged.push(v);
        gained += v;
        i++;
      } else {
        merged.push(vals[i]);
      }
    }
    while (merged.length < 4) merged.push(0);
    for (let pos = 0; pos < 4; pos++) {
      const idx =
        dir === "left" ? line * 4 + pos :
        dir === "right" ? line * 4 + (3 - pos) :
        dir === "up" ? pos * 4 + line :
        (3 - pos) * 4 + line;
      next[idx] = merged[pos];
    }
  }
  const moved = next.some((v, i) => v !== grid[i]);
  return { grid: next, moved, gained };
}

export function evaluateBoard(grid) {
  let snake = 0;
  let empties = 0;
  let smoothness = 0;
  let merges = 0;
  for (let i = 0; i < 16; i++) {
    const v = grid[i];
    if (v === 0) {
      empties++;
      continue;
    }
    const lv = Math.log2(v);
    snake += lv * SNAKE_WEIGHTS[i];
    const r = Math.floor(i / 4);
    const c = i % 4;
    if (c < 3 && grid[i + 1] > 0) {
      const rv = Math.log2(grid[i + 1]);
      smoothness -= Math.abs(lv - rv);
      if (v === grid[i + 1]) merges += lv;
    }
    if (r < 3 && grid[i + 4] > 0) {
      const dv = Math.log2(grid[i + 4]);
      smoothness -= Math.abs(lv - dv);
      if (v === grid[i + 4]) merges += lv;
    }
  }
  return snake * 0.08 + empties * 28 + merges * 8 + smoothness * 3.5;
}

function expectimax(grid, depth, isPlayer) {
  if (depth === 0) return evaluateBoard(grid);
  if (isPlayer) {
    let best = -Infinity;
    for (const dir of DIRS) {
      const r = slide(grid, dir);
      if (!r.moved) continue;
      const sc = expectimax(r.grid, depth - 1, false) + r.gained * 0.25;
      if (sc > best) best = sc;
    }
    return best === -Infinity ? -10000 : best;
  }
  const empty = [];
  for (let i = 0; i < 16; i++) if (grid[i] === 0) empty.push(i);
  if (empty.length === 0) return evaluateBoard(grid);
  const sample = empty.length > 6 ? empty.slice(0, 6) : empty;
  let total = 0;
  for (const idx of sample) {
    const g2 = [...grid]; g2[idx] = 2;
    const g4 = [...grid]; g4[idx] = 4;
    total += 0.9 * expectimax(g2, depth - 1, true) + 0.1 * expectimax(g4, depth - 1, true);
  }
  return total / sample.length;
}

export function bestMove(grid, depth = 3) {
  const scores = [];
  for (const dir of DIRS) {
    const r = slide(grid, dir);
    if (!r.moved) {
      scores.push({ dir, legal: false, score: -Infinity });
      continue;
    }
    const sc = expectimax(r.grid, depth - 1, false) + r.gained * 0.25;
    scores.push({ dir, legal: true, score: Number(sc.toFixed(2)) });
  }
  scores.sort((a, b) => b.score - a.score);
  return { best: scores[0].legal ? scores[0].dir : null, scores };
}
