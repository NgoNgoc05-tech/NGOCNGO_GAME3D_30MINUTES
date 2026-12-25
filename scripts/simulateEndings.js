import { CHAPTERS } from '../src/data/chapters/index.js';
import { ChapterManager } from '../src/systems/ChapterManager.js';
import { DialogueRunner } from '../src/systems/DialogueRunner.js';
import { evaluateEnding } from '../src/systems/EndingSystem.js';

const RUNS = 20000;
const SEED = 20261225;

// Deterministic PRNG (Mulberry32) for reproducible before/after comparisons
function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function runSingleSimulation(rng, npcManager, lightingMood) {
  let endingEvent = null;
  let activeSnapshot = null;

  const dialogueRunner = new DialogueRunner({
    onDialogueChange: (snapshot) => {
      activeSnapshot = snapshot;
    },
  });

  const chapterManager = new ChapterManager({
    chapters: CHAPTERS,
    npcManager,
    dialogueRunner,
    lightingMood,
    onChapterTransition: (t) => {
      if (t.mode === 'ending_ready') {
        endingEvent = t;
      }
    },
  });

  chapterManager.loadChapter('chapter_1');

  for (let c = 0; c < CHAPTERS.length; c += 1) {
    const chapter = chapterManager.currentChapter;
    const npcIds = Object.keys(chapter.dialogues.entryNodes);

    // Randomize talk order each chapter, revisiting until chapter completes
    let guard = 0;
    while (!chapterManager.evaluateProgress().isChapterComplete && guard < 12) {
      guard += 1;
      const order = [...npcIds];
      for (let i = order.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rng() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }

      for (const npcId of order) {
        dialogueRunner.startDialogue(npcId);
        if (activeSnapshot && activeSnapshot.choices.length > 0) {
          const nonLeave = activeSnapshot.choices.filter((ch) => ch.type !== 'LEAVE');
          const pool = nonLeave.length > 0 ? nonLeave : activeSnapshot.choices;
          const pick = pool[Math.floor(rng() * pool.length)];
          dialogueRunner.chooseOption(pick.index);
        }
        while (dialogueRunner.isActive) {
          dialogueRunner.advance();
        }
      }
    }

    if (c < CHAPTERS.length - 1) {
      chapterManager.goToNextChapter();
    }
  }

  if (!endingEvent) {
    throw new Error('Simulation failed to trigger ending_ready');
  }

  return evaluateEnding(endingEvent.endingInput);
}

const rng = createRng(SEED);
const npcManager = { loadNpcs() {}, clearNpcs() {} };
const lightingMood = { setMood() {} };

const counts = {
  bright_future: 0,
  second_chance: 0,
  lost_direction: 0,
  uncertain_future: 0,
};

const statSums = { study: 0, finance: 0, health: 0, relationship: 0, safety: 0 };
let avgSum = 0;
let minAvg = Infinity;
let maxAvg = -Infinity;

for (let i = 0; i < RUNS; i += 1) {
  const result = runSingleSimulation(rng, npcManager, lightingMood);
  counts[result.id] = (counts[result.id] || 0) + 1;
  avgSum += result.averageStat;
  if (result.averageStat < minAvg) minAvg = result.averageStat;
  if (result.averageStat > maxAvg) maxAvg = result.averageStat;
  for (const s of result.stats) {
    statSums[s.key] += s.value;
  }
}

console.log(`=== SIMULATION (${RUNS} random runs, seed=${SEED}) ===`);
for (const [id, count] of Object.entries(counts)) {
  const pct = ((count / RUNS) * 100).toFixed(2);
  console.log(`${id.padEnd(18)} ${String(count).padStart(6)}  (${pct}%)`);
}
console.log(
  `AvgStat mean=${(avgSum / RUNS).toFixed(2)} min=${minAvg} max=${maxAvg}`
);
console.log(
  'Stat means:',
  Object.fromEntries(
    Object.entries(statSums).map(([k, v]) => [k, Number((v / RUNS).toFixed(2))])
  )
);
