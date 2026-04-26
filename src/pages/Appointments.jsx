import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import MainLayout from "../layout/MainLayout";

// Generate 30-min slots from 9:00 AM to 5:00 PM
const generateTimeSlots = () => {
  const slots = [];
  let currentHour = 9;
  let currentMinute = 0;
  
  while (currentHour < 17) {
    const endMinute = currentMinute === 30 ? 0 : 30;
    const endHour = currentMinute === 30 ? currentHour + 1 : currentHour;
    
    const formatTime = (h, m) => {
      const period = h >= 12 ? 'PM' : 'AM';
      const displayH = h > 12 ? h - 12 : (h === 0 ? 12 : h);
      const displayM = m === 0 ? '00' : '30';
      return `${displayH}:${displayM} ${period}`;
    };
    
    slots.push(`${formatTime(currentHour, currentMinute)} - ${formatTime(endHour, endMinute)}`);
    
    currentMinute = endMinute;
    currentHour = endHour;
  }
  return slots;
};

const AVAILABLE_SLOTS = generateTimeSlots();

export default function Appointments() {
  const location = useLocation();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [formData, setFormData] = useState({
    doctor: "",
    date: "",
    timeSlot: "",
    reasonForVisit: "",
  });

  useEffect(() => {
    // Fetch doctors for the dropdown
    const fetchDoctors = async () => {
      try {
        const { data } = await axios.get("/profiles/doctors");
        setDoctors(data);
        if (data.length > 0) {
          // Auto-select doctor from location state, or default to the first one
          const defaultDoc = location.state?.doctorId || data[0].user._id;
          setFormData((prev) => ({ ...prev, doctor: defaultDoc }));
        }
      } catch (error) {
        console.error("Error fetching doctors:", error);
      }
    };
    fetchDoctors();
  }, []);

  // Fetch booked slots whenever doctor or date changes
  useEffect(() => {
    if (formData.doctor && formData.date) {
      fetchBookedSlots(formData.doctor, formData.date);
    } else {
      setBookedSlots([]); // reset if no date or doc
    }
  }, [formData.doctor, formData.date]);

  const fetchBookedSlots = async (doctorId, date) => {
    try {
      const { data } = await axios.get(`/appointments/booked-slots?doctorId=${doctorId}&date=${date}`);
      setBookedSlots(data);
    } catch (error) {
      console.error("Error fetching booked slots:", error);
    }
  };

  const handleSubmit = async () => {
    if (!formData.doctor || !formData.date || !formData.timeSlot || !formData.reasonForVisit) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      await axios.post("/appointments", formData);
      toast.success("Appointment booked successfully! ✅");
      
      // Redirect to My Appointments page after a short delay
      setTimeout(() => {
        navigate("/my-appointments");
      }, 1500);
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong ❌");
    }
  };

  return (
    <MainLayout>
      <div className="p-6 max-w-7xl mx-auto flex flex-col items-center">
        <div className="w-full max-w-2xl">
          <h1 className="text-3xl font-bold text-navy-900 dark:text-white tracking-tight mb-2">
            Book Appointment
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8">Schedule a consultation with our experienced doctors.</p>

          <div className="bg-white dark:bg-navy-800 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-navy-700 space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Select Doctor</label>
                <select
                  className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-3 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all appearance-none"
                  value={formData.doctor}
                  onChange={(e) => setFormData({ ...formData, doctor: e.target.value, timeSlot: "" })}
                >
                  {doctors.map((doc) => (
                    <option key={doc._id} value={doc.user._id}>
                      Dr. {doc.user.name} ({doc.specialization || "General"})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Date</label>
                <input
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-3 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value, timeSlot: "" })}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center justify-between">
                <span>Available Time Slots</span>
                {formData.date && <span className="text-xs font-normal text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 px-2 py-1 rounded-md">Smart Scheduling</span>}
              </label>
              
              {!formData.date ? (
                <div className="text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-navy-900 p-6 text-center rounded-2xl border border-dashed border-slate-300 dark:border-navy-600">
                  Please select a date first to view available time slots.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {AVAILABLE_SLOTS.map(slot => {
                    const isBooked = bookedSlots.includes(slot);
                    const isSelected = formData.timeSlot === slot;
                    
                    return (
                      <button
                        key={slot}
                        disabled={isBooked}
                        onClick={() => setFormData({ ...formData, timeSlot: slot })}
                        className={`py-3 px-3 text-sm font-medium rounded-xl border transition-all ${
                          isBooked 
                            ? "bg-slate-100 dark:bg-navy-800 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-navy-700 cursor-not-allowed line-through"
                            : isSelected
                              ? "bg-brand-600 border-brand-600 text-white shadow-md shadow-brand-500/30 ring-2 ring-brand-500 ring-offset-2 dark:ring-offset-navy-800"
                              : "bg-white dark:bg-navy-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-navy-600 hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400"
                        }`}
                      >
                        {slot.split(" - ")[0]}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Reason for Visit</label>
              <textarea
                placeholder="Briefly describe your symptoms or reason for visit..."
                className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-3 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all h-28 resize-none"
                value={formData.reasonForVisit}
                onChange={(e) => setFormData({ ...formData, reasonForVisit: e.target.value })}
              ></textarea>
            </div>

            <button
              className="w-full bg-slate-900 dark:bg-brand-600 hover:bg-slate-800 dark:hover:bg-brand-500 text-white font-bold py-4 rounded-xl transition-all shadow-md mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleSubmit}
              disabled={!formData.doctor || !formData.date || !formData.timeSlot || !formData.reasonForVisit}
            >
              Confirm Appointment
            </button>

          </div>
        </div>
      </div>
    </MainLayout>
  );
}