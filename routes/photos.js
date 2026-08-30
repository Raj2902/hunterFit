const express = require("express");
const multer = require("multer");
const streamifier = require("streamifier");
const auth = require("../middleware/auth");
const cloudinary = require("../config/cloudinary");
const Photo = require("../models/Photo");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

function uploadToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder }, (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
    streamifier.createReadStream(buffer).pipe(stream);
  });
}

router.post("/", auth, upload.single("photo"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No photo uploaded" });
    const { date, note } = req.body;
    const result = await uploadToCloudinary(req.file.buffer, `hunter-fit/${req.userId}`);
    const photo = await Photo.create({
      user: req.userId,
      url: result.secure_url,
      publicId: result.public_id,
      date: date || new Date().toISOString().slice(0, 10),
      note: note || "",
    });
    res.json({ photo });
  } catch (err) {
    res.status(500).json({ error: "Upload failed", detail: err.message });
  }
});

router.get("/", auth, async (req, res) => {
  try {
    const photos = await Photo.find({ user: req.userId }).sort({ date: 1 });
    res.json({ photos });
  } catch (err) {
    res.status(500).json({ error: "Could not load photos", detail: err.message });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const photo = await Photo.findOne({ _id: req.params.id, user: req.userId });
    if (!photo) return res.status(404).json({ error: "Photo not found" });
    await cloudinary.uploader.destroy(photo.publicId);
    await photo.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Delete failed", detail: err.message });
  }
});

module.exports = router;
