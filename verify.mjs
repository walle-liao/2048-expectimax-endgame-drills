import { readFileSync } from "node:fs";
import { bestMove, slide } from "./expectimax.mjs";

const drills = JSON.parse(readFileSync(new URL("./drills.json", import.meta.url), "utf8"));
let passed = 0;

for (const d of drills) {
  let g = [...d.grid];
  for (let i = 0; i < d.solution.length; i++) {
    const step = d.solution[i];
    const r = slide(g, step.dir);
    if (!r.moved) {
      console.error(`FAIL ${d.id} step ${i}: illegal move ${step.dir}`);
      process.exit(1);
    }
    g = r.grid;
    if (step.spawnAfter) {
      if (g[step.spawnAfter.index] !== 0) {
        console.error(`FAIL ${d.id} step ${i}: spawn cell ${step.spawnAfter.index} not empty`);
        process.exit(1);
      }
      g[step.spawnAfter.index] = step.spawnAfter.value;
    }
  }
  const empties = g.filter((v) => v === 0).length;
  const maxTile = Math.max(...g);
  const eval0 = bestMove(d.grid, 3);
  console.log(`PASS ${d.id.padEnd(28)} steps=${d.solution.length}  endMax=${String(maxTile).padStart(4)}  endEmpty=${empties}  expectimaxBest=${eval0.best}`);
  passed++;
}

// Verify the 90% instant-death trap on Drill #11
const fork = drills.find((d) => d.id === "life-or-death-spawn-choice");
const upTrap = slide(fork.grid, "up").grid;
upTrap[13] = 2; // 90% spawn
const legalAfterUp = ["left", "right", "up", "down"].filter((dir) => slide(upTrap, dir).moved);
if (legalAfterUp.length !== 0) {
  console.error("Expected 0 legal moves after UP + 2 spawn on Drill #11");
  process.exit(1);
}
console.log(`\nVerified ${passed}/${drills.length} drills + confirmed 90% instant-death trap on Drill #11 (0 legal moves).`);
