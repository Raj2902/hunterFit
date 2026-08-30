const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema(
  {
    key: String, // e.g. "pushups"
    label: String, // e.g. "Push-ups"
    target: Number,
    unit: String, // "reps" | "seconds" | "minutes"
    done: { type: Boolean, default: false },
  },
  { _id: false }
);

const QuestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    rankAtGeneration: String,
    levelAtGeneration: Number,
    tasks: [TaskSchema],
    completed: { type: Boolean, default: false },
    xpAwarded: { type: Number, default: 0 },
  },
  { timestamps: true }
);

QuestSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Quest", QuestSchema);
