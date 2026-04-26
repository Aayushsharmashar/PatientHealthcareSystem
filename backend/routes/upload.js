import express from "express";
import multer from "multer";
import Report from "../models/Report.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// @desc    Upload a new report
// @route   POST /api/upload
// @access  Private (Patient only)
router.post("/", protect, authorize("Patient"), upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a file" });
    }

    const report = await Report.create({
      patient: req.user._id,
      fileName: req.file.filename,
      filePath: req.file.path,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });

    res.status(201).json({
      message: "File uploaded successfully",
      report,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get logged-in patient's reports
// @route   GET /api/upload/my-reports
// @access  Private (Patient)
router.get("/my-reports", protect, authorize("Patient"), async (req, res) => {
  try {
    const reports = await Report.find({ patient: req.user._id }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get a specific patient's reports
// @route   GET /api/upload/patient/:id
// @access  Private (Doctor, Admin)
router.get("/patient/:id", protect, authorize("Doctor", "Admin"), async (req, res) => {
  try {
    const reports = await Report.find({ patient: req.params.id }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;