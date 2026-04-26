import mongoose from "mongoose";

const recordSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
    },
    symptoms: [String],
    diagnosis: {
      type: String,
      required: true,
    },
    prescription: [
      {
        medicationName: String,
        dosage: String,
        frequency: String,
        duration: String,
      },
    ],
    doctorNotes: {
      type: String,
    },
    attachments: [String], // URLs to local or remote storage
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Record", recordSchema);
