# 2048 Expectimax Solver & 12 Verified Endgame Rescue Drills

A zero-dependency JavaScript **Expectimax evaluator** and a mathematically verified **12-scenario 2048 endgame & dead-board rescue dataset** (`drills.json`) with a deterministic Node.js verifier (`verify.mjs`).

> Want to play and practice all 12 drills interactively with step-by-step 4-direction AI comparisons? Try the live board at **[2048 Crown — Interactive Strategy & Endgame Drills](https://2048crown.com/2048-strategy)** or test custom stuck boards in the **[2048 Expectimax AI Solver](https://2048crown.com/2048-ai)**.

## What's Inside

| File | Description |
| --- | --- |
| `drills.json` | 12 playable 4x4 endgame & crisis boards (Beginner, Intermediate, and real 0-empty / 1-empty Pro rescues) with deterministic `spawnAfter` states |
| `expectimax.mjs` | Zero-dependency 4x4 slide engine + Expectimax search (snake monotonicity, empty space, merge adjacency, smoothness) |
| `verify.mjs` | CLI test harness proving every solution step is legal and confirming the 90% instant-death spawn trap in Drill #11 |

## Quick Start

Requires Node.js 18+ (no `npm install` needed):

```bash
node verify.mjs
```

Example output:

```text
PASS corner-anchor                steps=1  endMax= 512  endEmpty=5  expectimaxBest=down
PASS full-row-shield              steps=2  endMax= 512  endEmpty=7  expectimaxBest=down
PASS snake-cascade                steps=4  endMax=1024  endEmpty=8  expectimaxBest=down
...
PASS life-or-death-spawn-choice   steps=4  endMax= 256  endEmpty=4  expectimaxBest=down
PASS move240-zero-empty-chain     steps=5  endMax= 256  endEmpty=5  expectimaxBest=left

Verified 12/12 drills + confirmed 90% instant-death trap on Drill #11 (0 legal moves).
```

## Highlight: The 90% Instant-Death vs. 100% Double-Merge Fork (Drill #11)

Consider this real 0-empty board where Left and Right are completely locked:

```text
[  2,   8,   4,   2 ]
[  4, 128, 256,   8 ]
[ 32,   2,   8,   4 ]
[  4,   2,   4,   2 ]
```

- **Trap (`Up`)**: Merges `2+2=4` at `R3C2`, opening `R4C2` between `[4, _, 4, 2]`. When a `2` spawns there (**90% probability**), **0 legal moves remain** — instant Game Over.
- **Rescue (`Down -> Right -> Up -> Left`)**: Merges `2+2=4` into bottom row `[4, 4, 4, 2]` while opening `R1C2` between `2` and `4` (`[2, _, 4, 2]`). Whether a `2` or `4` spawns (**100% probability**), the next move triggers a guaranteed double-row merge, followed by `8+8=16`, opening **4 empty cells** and evacuating `128` onto the left wall.

## Interactive Play & Tools

- Play Classic 4x4, Daily Live Throne, 4096, 5x5, 8x8 & Evil mode: **[2048crown.com](https://2048crown.com/)**
- Interactive 12-drill Endgame Rescue Dojo: **[2048crown.com/2048-strategy](https://2048crown.com/2048-strategy)**
- Browser Expectimax Solver & Custom Board Editor: **[2048crown.com/2048-ai](https://2048crown.com/2048-ai)**

## License

MIT
