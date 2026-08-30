// 8 major ranks x sub-tiers = many ranks, so progress feels frequent.
// Levels 1-100. Each major rank spans a range of levels, split into 3 sub-tiers
// (III -> II -> I, ascending), except Monarch which is the final single tier.

const MAJOR_RANKS = [
  { key: "E", name: "E-Rank", from: 1, to: 10 },
  { key: "D", name: "D-Rank", from: 11, to: 20 },
  { key: "C", name: "C-Rank", from: 21, to: 32 },
  { key: "B", name: "B-Rank", from: 33, to: 45 },
  { key: "A", name: "A-Rank", from: 46, to: 58 },
  { key: "S", name: "S-Rank", from: 59, to: 72 },
  { key: "National", name: "National Level", from: 73, to: 88 },
  { key: "Monarch", name: "Shadow Monarch", from: 89, to: 100 },
];

function getRankForLevel(level) {
  const major = MAJOR_RANKS.find((r) => level >= r.from && level <= r.to) || MAJOR_RANKS[MAJOR_RANKS.length - 1];
  if (major.key === "Monarch") {
    return { major: major.key, label: major.name, sub: null };
  }
  const span = major.to - major.from + 1;
  const tierSize = Math.ceil(span / 3);
  const posInMajor = level - major.from; // 0-indexed
  const tierIndex = Math.min(2, Math.floor(posInMajor / tierSize)); // 0,1,2
  const subLabel = ["III", "II", "I"][tierIndex];
  return { major: major.key, label: `${major.name} ${subLabel}`, sub: subLabel };
}

// XP required to go from `level` to `level+1`. Gently increasing curve.
function xpToNextLevel(level) {
  return Math.round(80 + level * 12);
}

// Cap level at 100.
function applyXp(currentLevel, currentXp, gainedXp) {
  let level = currentLevel;
  let xp = currentXp + gainedXp;
  let leveledUp = false;
  while (level < 100 && xp >= xpToNextLevel(level)) {
    xp -= xpToNextLevel(level);
    level += 1;
    leveledUp = true;
  }
  if (level >= 100) {
    level = 100;
  }
  return { level, xp, leveledUp };
}

module.exports = { MAJOR_RANKS, getRankForLevel, xpToNextLevel, applyXp };
