const express = require("express");
const auth = require("../middleware/auth");
const Progress = require("../models/Progress");
const User = require("../models/User");
const { getRankForLevel, xpToNextLevel, MAJOR_RANKS } = require("../utils/rankSystem");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    const [user, progress] = await Promise.all([
      User.findById(req.userId).select("username hunterName"),
      Progress.findOne({ user: req.userId }),
    ]);
    const rank = getRankForLevel(progress.level);
    res.json({
      user,
      progress,
      rank,
      xpForNextLevel: xpToNextLevel(progress.level),
      allRanks: MAJOR_RANKS,
    });
  } catch (err) {
    res.status(500).json({ error: "Could not load profile", detail: err.message });
  }
});

router.patch("/name", auth, async (req, res) => {
  try {
    const { hunterName } = req.body;
    const user = await User.findByIdAndUpdate(req.userId, { hunterName }, { new: true }).select("username hunterName");
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: "Could not update name", detail: err.message });
  }
});

module.exports = router;
