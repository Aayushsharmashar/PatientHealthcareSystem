import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import MainLayout from "../layout/MainLayout";

export default function PatientForm() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [formData, setFormData] = useState({
    patient: "",
    symptoms: "",
    diagnosis: "",
    prescription: "",
  });

  useEffect(() => {
    // Fetch all patients for the doctor to select from
    const fetchPatients = async () => {
      try {
        const { data } = await axios.get("/profiles/patients");
        setPatients(data);
        if (data.length > 0) {
          setFormData((prev) => ({ ...prev, patient: data[0]._id }));
        }
      } catch (error) {
        console.error("Error fetching patients:", error);
      }
    };
    fetchPatients();
  }, []);

  const handleSubmit = async () => {
    if (!formData.patient || !formData.symptoms || !formData.diagnosis) {
      toast.error("Please fill in the required fields");
      return;
    }

    try {
      // Create prescription array (simplified for this form)
      const prescriptionData = formData.prescription ? [{ medicationName: formData.prescription, dosage: "As prescribed", frequency: "Daily", duration: "1 Week" }] : [];

      await axios.post("/records", {
        patient: formData.patient,
        symptoms: formData.symptoms.split(",").map(s => s.trim()),
        diagnosis: formData.diagnosis,
        prescription: prescriptionData,
      });

      toast.success("Patient EHR Record saved successfully! ✅");
      navigate("/records");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save record");
    }
  };

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto glass-panel p-8 space-y-6 mt-6">

        <h2 className="text-2xl font-bold text-navy-900 tracking-tight">
          Create EHR Record
        </h2>

        <div className="grid grid-cols-2 gap-5">
          
          <div className="col-span-2">
            <label className="label-modern">Select Patient</label>
            <select
              className="input-modern"
              value={formData.patient}
              onChange={(e) => setFormData({ ...formData, patient: e.target.value })}
            >
              {patients.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} ({p.email})
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-2">
            <label className="label-modern">Diagnosis (Required)</label>
            <input
              className="input-modern"
              placeholder="e.g. Viral Fever"
              value={formData.diagnosis}
              onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
            />
          </div>

          <div className="col-span-2">
            <label className="label-modern">Symptoms (Required, comma separated)</label>
            <textarea
              className="input-modern h-20"
              placeholder="e.g. Headache, Nausea, High Temperature"
              value={formData.symptoms}
              onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
            ></textarea>
          </div>

          <div className="col-span-2">
            <label className="label-modern">Prescription Medication (Optional)</label>
            <input
              className="input-modern"
              placeholder="e.g. Paracetamol 500mg"
              value={formData.prescription}
              onChange={(e) => setFormData({ ...formData, prescription: e.target.value })}
            />
          </div>

        </div>

        <button onClick={handleSubmit} className="w-full btn-primary">
          Save Electronic Health Record
        </button>
      </div>
    </MainLayout>
  );
}