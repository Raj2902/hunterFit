const mongoose = require("mongoose");

const PhotoSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    note: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Photo", PhotoSchema);
