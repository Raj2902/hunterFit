const express = require("express");
const auth = require("../middleware/auth");
const Quest = require("../models/Quest");
const Progress = require("../models/Progress");
const { generateTasksForLevel } = require("../utils/questGenerator");
const { getRankForLevel, applyXp } = require("../utils/rankSystem");

const router = express.Router();

function todayStr() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD (UTC-based, simple & consistent)
}

// GET today's quest, creating it if it doesn't exist yet.
router.get("/today", auth, async (req, res) => {
  try {
    const date = todayStr();
    let progress = await Progress.findOne({ user: req.userId });
    if (!progress) progress = await Progress.create({ user: req.userId });

    let quest = await Quest.findOne({ user: req.userId, date });
    if (!quest) {
      const tasks = generateTasksForLevel(progress.level);
      const rank = getRankForLevel(progress.level);
      quest = await Quest.create({
        user: req.userId,
        date,
        tasks,
        rankAtGeneration: rank.label,
        levelAtGeneration: progress.level,
      });
    }
    res.json({ quest });
  } catch (err) {
    res.status(500).json({ error: "Could not load today's quest", detail: err.message });
  }
});

// Toggle a single task's done state (autosave as user checks things off).
router.patch("/:questId/task/:taskKey", auth, async (req, res) => {
  try {
    const { questId, taskKey } = req.params;
    const { done } = req.body;
    const quest = await Quest.findOne({ _id: questId, user: req.userId });
    if (!quest) return res.status(404).json({ error: "Quest not found" });
    if (quest.completed) return res.status(400).json({ error: "Quest already completed" });

    const task = quest.tasks.find((t) => t.key === taskKey);
    if (!task) return res.status(404).json({ error: "Task not found" });
    task.done = !!done;
    await quest.save();
    res.json({ quest });
  } catch (err) {
    res.status(500).json({ error: "Could not update task", detail: err.message });
  }
});

// Complete the whole quest: award XP, update streak + lifetime stats.
router.post("/:questId/complete", auth, async (req, res) => {
  try {
    const quest = await Quest.findOne({ _id: req.params.questId, user: req.userId });
    if (!quest) return res.status(404).json({ error: "Quest not found" });
    if (quest.completed) return res.status(400).json({ error: "Quest already completed" });

    const allDone = quest.tasks.every((t) => t.done);
    if (!allDone) return res.status(400).json({ error: "Complete all tasks first" });

    const progress = await Progress.findOne({ user: req.userId });

    // Streak logic
    const today = quest.date;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    let streak = progress.streak;
    if (progress.lastCompletedDate === yesterday) streak += 1;
    else if (progress.lastCompletedDate === today) streak = progress.streak; // safety, shouldn't happen
    else streak = 1;

    const xpGain = 60 + Math.min(streak, 20) * 4;
    const { level, xp, leveledUp } = applyXp(progress.level, progress.xp, xpGain);

    // Update lifetime stat totals
    for (const t of quest.tasks) {
      if (t.key === "plankSeconds") progress.totals.plankSeconds += t.target;
      else if (t.key === "skippingMinutes") progress.totals.skippingMinutes += t.target;
      else if (t.key === "runningMinutes") progress.totals.runningMinutes += t.target;
      else if (progress.totals[t.key] !== undefined) progress.totals[t.key] += t.target;
    }
    progress.totals.questsCompleted += 1;
    progress.level = level;
    progress.xp = xp;
    progress.streak = streak;
    progress.longestStreak = Math.max(progress.longestStreak, streak);
    progress.lastCompletedDate = today;
    await progress.save();

    quest.completed = true;
    quest.xpAwarded = xpGain;
    await quest.save();

    const rank = getRankForLevel(level);
    res.json({ quest, progress, rank, xpGain, leveledUp });
  } catch (err) {
    res.status(500).json({ error: "Could not complete quest", detail: err.message });
  }
});

// History for calendar heatmap: list of { date, completed }.
router.get("/history", auth, async (req, res) => {
  try {
    const quests = await Quest.find({ user: req.userId })
      .select("date completed xpAwarded")
      .sort({ date: 1 });
    res.json({ quests });
  } catch (err) {
    res.status(500).json({ error: "Could not load history", detail: err.message });
  }
});

module.exports = router;
