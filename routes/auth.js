const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Progress = require("../models/Progress");

const router = express.Router();

// Registration requires a signup code (set in env) so random visitors to your
// public Vercel URL can't create accounts. Only you know the code.
router.post("/register", async (req, res) => {
  try {
    const { username, password, hunterName, signupCode } = req.body;
    if (!username || !password || !signupCode) {
      return res.status(400).json({ error: "Username, password and signup code are required" });
    }
    if (signupCode !== process.env.APP_SIGNUP_CODE) {
      return res.status(403).json({ error: "Invalid signup code" });
    }
    const existing = await User.findOne({ username: username.toLowerCase() });
    if (existing) return res.status(409).json({ error: "Username already taken" });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: username.toLowerCase(),
      passwordHash,
      hunterName: hunterName || "Hunter",
    });
    await Progress.create({ user: user._id });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "90d" });
    res.json({ token, hunterName: user.hunterName });
  } catch (err) {
    res.status(500).json({ error: "Registration failed", detail: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username: (username || "").toLowerCase() });
    if (!user) return res.status(401).json({ error: "Invalid username or password" });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(401).json({ error: "Invalid username or password" });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "90d" });
    res.json({ token, hunterName: user.hunterName });
  } catch (err) {
    res.status(500).json({ error: "Login failed", detail: err.message });
  }
});

module.exports = router;
