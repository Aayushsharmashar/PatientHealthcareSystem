import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import appointmentRoutes from "./routes/appointment.js";
import uploadRoutes from "./routes/upload.js";
import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profiles.js";
import recordRoutes from "./routes/records.js";
import adminRoutes from "./routes/admin.js";
import messageRoutes from "./routes/messages.js";




const app = express(); // ✅ THIS WAS MISSING

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/appointments", appointmentRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/messages", messageRoutes);

// Serve uploads folder statically
app.use("/uploads", express.static("uploads"));

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/healthcare")
  .then(() => console.log("MongoDB Connected ✅"))
  .catch(err => {
    console.error("❌ MongoDB Connection Error:", err.message);
    console.error("Please make sure your local MongoDB server is running!");
    process.exit(1); // Exit the process with failure
  });

// Test route
app.get("/", (req, res) => {
  res.send("API is working ✅");
});

// Start server
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});