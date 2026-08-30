require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/auth");
const questRoutes = require("./routes/quests");
const profileRoutes = require("./routes/profile");
const photoRoutes = require("./routes/photos");

const app = express();
app.use(cors());
app.use(express.json());

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ error: "Database connection failed", detail: err.message });
  }
});

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/quests", questRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/photos", photoRoutes);

const PORT = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`Hunter Fit backend running on port ${PORT}`));
}

module.exports = app;
