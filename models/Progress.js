const mongoose = require("mongoose");

const ProgressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    level: { type: Number, default: 1 },
    xp: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastCompletedDate: { type: String, default: null }, // YYYY-MM-DD
    totals: {
      pushups: { type: Number, default: 0 },
      squats: { type: Number, default: 0 },
      situps: { type: Number, default: 0 },
      lunges: { type: Number, default: 0 },
      burpees: { type: Number, default: 0 },
      plankSeconds: { type: Number, default: 0 },
      skippingMinutes: { type: Number, default: 0 },
      runningMinutes: { type: Number, default: 0 },
      questsCompleted: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Progress", ProgressSchema);
