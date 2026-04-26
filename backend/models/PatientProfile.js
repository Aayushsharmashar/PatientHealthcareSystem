import mongoose from "mongoose";

const patientProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    dateOfBirth: {
      type: Date,
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
    },
    bloodGroup: {
      type: String,
    },
    phoneNumber: {
      type: String,
    },
    address: {
      type: String,
    },
    emergencyContact: {
      name: String,
      relation: String,
      phone: String,
    },
    allergies: [String],
    chronicConditions: [String],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("PatientProfile", patientProfileSchema);
