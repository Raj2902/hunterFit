const { MAJOR_RANKS } = require("./rankSystem");

// Baseline targets at the START of each major rank. Values interpolate
// smoothly between these anchors as level increases, so difficulty ramps
// gradually instead of jumping at rank-up.
const ANCHORS = {
  E: { pushups: 5, squats: 10, situps: 5, lunges: 0, burpees: 0, plankSeconds: 15, skippingMinutes: 2, runningMinutes: 0 },
  D: { pushups: 15, squats: 20, situps: 15, lunges: 10, burpees: 0, plankSeconds: 30, skippingMinutes: 4, runningMinutes: 0 },
  C: { pushups: 25, squats: 30, situps: 25, lunges: 20, burpees: 5, plankSeconds: 45, skippingMinutes: 6, runningMinutes: 2 },
  B: { pushups: 35, squats: 40, situps: 35, lunges: 30, burpees: 10, plankSeconds: 60, skippingMinutes: 8, runningMinutes: 5 },
  A: { pushups: 45, squats: 55, situps: 45, lunges: 40, burpees: 15, plankSeconds: 90, skippingMinutes: 10, runningMinutes: 8 },
  S: { pushups: 60, squats: 70, situps: 60, lunges: 50, burpees: 20, plankSeconds: 120, skippingMinutes: 15, runningMinutes: 12 },
  National: { pushups: 80, squats: 90, situps: 80, lunges: 60, burpees: 30, plankSeconds: 150, skippingMinutes: 20, runningMinutes: 18 },
  Monarch: { pushups: 100, squats: 110, situps: 100, lunges: 75, burpees: 40, plankSeconds: 180, skippingMinutes: 25, runningMinutes: 25 },
};

const LABELS = {
  pushups: { label: "Push-ups", unit: "reps" },
  squats: { label: "Squats", unit: "reps" },
  situps: { label: "Sit-ups", unit: "reps" },
  lunges: { label: "Lunges (each leg)", unit: "reps" },
  burpees: { label: "Burpees", unit: "reps" },
  plankSeconds: { label: "Plank Hold", unit: "seconds" },
  skippingMinutes: { label: "Skipping Rope", unit: "minutes" },
  runningMinutes: { label: "Run / Brisk Walk", unit: "minutes" },
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function generateTasksForLevel(level) {
  const majorIdx = MAJOR_RANKS.findIndex((r) => level >= r.from && level <= r.to);
  const major = MAJOR_RANKS[Math.max(0, majorIdx)];
  const nextMajor = MAJOR_RANKS[Math.min(MAJOR_RANKS.length - 1, majorIdx + 1)];
  const span = major.to - major.from + 1;
  const t = span <= 1 ? 0 : (level - major.from) / span;

  const startAnchor = ANCHORS[major.key];
  const endAnchor = ANCHORS[nextMajor.key];

  const tasks = [];
  for (const key of Object.keys(startAnchor)) {
    const startVal = startAnchor[key];
    const endVal = endAnchor[key];
    const rawVal = lerp(startVal, endVal, t);
    const roundedVal = key === "plankSeconds" ? Math.round(rawVal / 5) * 5 : Math.round(rawVal);
    if (roundedVal <= 0) continue; // skip zero-target exercises (e.g. burpees at low E-rank)
    tasks.push({
      key,
      label: LABELS[key].label,
      target: roundedVal,
      unit: LABELS[key].unit,
      done: false,
    });
  }
  return tasks;
}

module.exports = { generateTasksForLevel };
