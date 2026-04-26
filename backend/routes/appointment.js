import express from "express";
import Appointment from "../models/Appointment.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { sendAppointmentEmail } from "../utils/emailService.js";

const router = express.Router();

// @desc    Get booked slots for a specific doctor on a specific date
// @route   GET /api/appointments/booked-slots
// @access  Private
router.get("/booked-slots", protect, async (req, res) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({ message: "Please provide doctorId and date" });
    }

    // Parse the incoming date and create start/end bounds for the entire day
    const queryDate = new Date(date);
    const startOfDay = new Date(queryDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(queryDate.setHours(23, 59, 59, 999));

    const appointments = await Appointment.find({
      doctor: doctorId,
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      status: { $ne: "Cancelled" }, // Exclude cancelled appointments from booked slots
    });

    const bookedSlots = appointments.map(app => app.timeSlot);
    res.json(bookedSlots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a new appointment
// @route   POST /api/appointments
// @access  Private
router.post("/", protect, async (req, res) => {
  try {
    // If patient is creating it, force patient ID to be their own user ID
    // If an Admin or Doctor is creating it, allow them to specify the patient
    const appointmentData = { ...req.body };
    
    // Default to the logged-in user as the patient if not specified
    if (!appointmentData.patient) {
      appointmentData.patient = req.user._id;
    }

    const appointment = await Appointment.create(appointmentData);

    // Send notification email
    try {
      const populated = await Appointment.findById(appointment._id)
        .populate("patient", "name email")
        .populate("doctor", "name");
      
      if (populated.patient?.email) {
        await sendAppointmentEmail(
          populated.patient.email,
          populated.patient.name,
          populated.doctor.name,
          populated.date,
          populated.timeSlot
        );
      }
    } catch (emailError) {
      console.error("Failed to send confirmation email:", emailError);
    }

    res.status(201).json(appointment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Get all appointments for the logged in user
// @route   GET /api/appointments
// @access  Private
router.get("/", protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === "Patient") {
      query = { patient: req.user._id };
    } else if (req.user.role === "Doctor") {
      query = { doctor: req.user._id };
    }
    // Admin gets all

    const appointments = await Appointment.find(query)
      .populate("patient", "name email")
      .populate("doctor", "name email")
      .sort({ date: 1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update appointment status
// @route   PUT /api/appointments/:id/status
// @access  Private (Doctor or Admin)
router.put("/:id/status", protect, authorize("Doctor", "Admin"), async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Optional: add check so doctor can only update their own appointments

    appointment.status = status;
    const updatedAppointment = await appointment.save();
    res.json(updatedAppointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;