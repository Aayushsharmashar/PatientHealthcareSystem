import express from "express";
import User from "../models/User.js";
import DoctorProfile from "../models/DoctorProfile.js";
import PatientProfile from "../models/PatientProfile.js";
import Appointment from "../models/Appointment.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes are protected and require Admin role
router.use(protect, authorize("Admin"));

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
router.get("/users", async (req, res) => {
  try {
    const users = await User.find({}).select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete a user and associated profiles/appointments
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
router.delete("/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role === "Admin") {
      return res.status(400).json({ message: "Cannot delete admin users" });
    }

    // Delete profiles
    if (user.role === "Doctor") {
      await DoctorProfile.findOneAndDelete({ user: user._id });
    } else if (user.role === "Patient") {
      await PatientProfile.findOneAndDelete({ user: user._id });
    }

    // Delete associated appointments
    await Appointment.deleteMany({
      $or: [{ patient: user._id }, { doctor: user._id }]
    });

    // Delete user
    await user.deleteOne();

    res.json({ message: "User removed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all appointments
// @route   GET /api/admin/appointments
// @access  Private/Admin
router.get("/appointments", async (req, res) => {
  try {
    const appointments = await Appointment.find({})
      .populate("patient", "name email")
      .populate("doctor", "name email");
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
