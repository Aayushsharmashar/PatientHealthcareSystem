import express from "express";
import PatientProfile from "../models/PatientProfile.js";
import DoctorProfile from "../models/DoctorProfile.js";
import User from "../models/User.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// @desc    Get current user profile (Patient or Doctor)
// @route   GET /api/profiles/me
// @access  Private
router.get("/me", protect, async (req, res) => {
  try {
    let profile;
    if (req.user.role === "Patient") {
      profile = await PatientProfile.findOne({ user: req.user._id }).populate("user", "name email role");
    } else if (req.user.role === "Doctor") {
      profile = await DoctorProfile.findOne({ user: req.user._id }).populate("user", "name email role");
    }

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create or update user profile
// @route   PUT /api/profiles/me
// @access  Private
router.put("/me", protect, async (req, res) => {
  try {
    const { name, email, ...profileData } = req.body;

    // Update User model if name or email provided
    if (name || email) {
      const userUpdate = {};
      if (name) userUpdate.name = name;
      if (email) {
        // Check if email is taken by another user
        const existingUser = await User.findOne({ email, _id: { $ne: req.user._id } });
        if (existingUser) {
          return res.status(400).json({ message: "Email is already taken" });
        }
        userUpdate.email = email;
      }
      await User.findByIdAndUpdate(req.user._id, userUpdate);
    }

    // Update specific profile (Patient or Doctor)
    let profile;
    if (req.user.role === "Patient") {
      profile = await PatientProfile.findOneAndUpdate(
        { user: req.user._id },
        { ...profileData, user: req.user._id },
        { new: true, upsert: true }
      ).populate("user", "name email role");
    } else if (req.user.role === "Doctor") {
      profile = await DoctorProfile.findOneAndUpdate(
        { user: req.user._id },
        { ...profileData, user: req.user._id },
        { new: true, upsert: true }
      ).populate("user", "name email role");
    }

    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all doctor profiles
// @route   GET /api/profiles/doctors
// @access  Public
router.get("/doctors", async (req, res) => {
  try {
    const doctors = await DoctorProfile.find({}).populate("user", "name email");
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get single doctor profile
// @route   GET /api/profiles/doctors/:id
// @access  Public
router.get("/doctors/:id", async (req, res) => {
  try {
    const doctor = await DoctorProfile.findOne({ user: req.params.id })
      .populate("user", "name email")
      .populate("reviews.patient", "name");
    
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add review for a doctor
// @route   POST /api/profiles/doctors/:id/reviews
// @access  Private (Patient only)
router.post("/doctors/:id/reviews", protect, authorize("Patient"), async (req, res) => {
  try {
    const { rating, comment } = req.body;
    
    const doctor = await DoctorProfile.findOne({ user: req.params.id });
    
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    // Check if patient already reviewed
    const alreadyReviewed = doctor.reviews.find(
      (r) => r.patient.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      return res.status(400).json({ message: "You have already reviewed this doctor" });
    }

    const review = {
      patient: req.user._id,
      rating: Number(rating),
      comment,
    };

    doctor.reviews.push(review);
    await doctor.save();
    
    res.status(201).json({ message: "Review added successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all patients for selection
// @route   GET /api/profiles/patients
// @access  Private (Doctor, Admin)
router.get("/patients", protect, authorize("Doctor", "Admin"), async (req, res) => {
  try {
    const patients = await User.find({ role: "Patient" }).select("name email");
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
