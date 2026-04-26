import express from "express";
import Message from "../models/Message.js";
import User from "../models/User.js";
import Appointment from "../models/Appointment.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// @desc    Send a new message
// @route   POST /api/messages
// @access  Private
router.post("/", protect, async (req, res) => {
  try {
    const { receiverId, content } = req.body;

    if (!receiverId || !content) {
      return res.status(400).json({ message: "Please provide receiverId and content" });
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      content,
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get contacts (people you have chatted with or had appointments with)
// @route   GET /api/messages/contacts
// @access  Private
router.get("/contacts", protect, async (req, res) => {
  try {
    const currentUserId = req.user._id;
    let query = {};
    
    // Get unique users from appointments
    if (req.user.role === "Patient") {
      query = { patient: currentUserId };
    } else if (req.user.role === "Doctor") {
      query = { doctor: currentUserId };
    }

    const appointments = await Appointment.find(query)
      .populate("patient", "name email role")
      .populate("doctor", "name email role");

    const contactsMap = new Map();

    appointments.forEach((app) => {
      if (req.user.role === "Patient" && app.doctor) {
        contactsMap.set(app.doctor._id.toString(), app.doctor);
      } else if (req.user.role === "Doctor" && app.patient) {
        contactsMap.set(app.patient._id.toString(), app.patient);
      }
    });

    // Also get people you've sent messages to or received from (in case no appointment exists)
    const messages = await Message.find({
      $or: [{ sender: currentUserId }, { receiver: currentUserId }],
    }).populate("sender", "name email role").populate("receiver", "name email role");

    messages.forEach((msg) => {
      const otherUser = msg.sender._id.toString() === currentUserId.toString() ? msg.receiver : msg.sender;
      if (otherUser && !contactsMap.has(otherUser._id.toString())) {
        contactsMap.set(otherUser._id.toString(), otherUser);
      }
    });

    res.json(Array.from(contactsMap.values()));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get conversation between current user and another user
// @route   GET /api/messages/:userId
// @access  Private
router.get("/:userId", protect, async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const otherUserId = req.params.userId;

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: otherUserId },
        { sender: otherUserId, receiver: currentUserId },
      ],
    }).sort({ createdAt: 1 }); // Oldest to newest for chat UI

    // Mark messages as read
    await Message.updateMany(
      { sender: otherUserId, receiver: currentUserId, read: false },
      { $set: { read: true } }
    );

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
