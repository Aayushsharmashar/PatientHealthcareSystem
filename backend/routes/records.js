import express from "express";
import Record from "../models/Record.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// @desc    Create a new EHR record
// @route   POST /api/records
// @access  Private (Doctor only)
router.post("/", protect, authorize("Doctor", "Admin"), async (req, res) => {
  try {
    // Force the doctor field to be the logged in user
    const recordData = { ...req.body, doctor: req.user._id };
    const record = await Record.create(recordData);
    res.status(201).json(record);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Get all records for a specific patient
// @route   GET /api/records/patient/:id
// @access  Private
router.get("/patient/:id", protect, async (req, res) => {
  try {
    // Security check: Only the patient themselves, or a Doctor/Admin can view these
    if (req.user.role === "Patient" && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: "Not authorized to view these records" });
    }

    const records = await Record.find({ patient: req.params.id })
      .populate("doctor", "name")
      .populate("appointment", "date reasonForVisit")
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
