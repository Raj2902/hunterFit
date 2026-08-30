const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    hunterName: { type: String, default: "Hunter" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
