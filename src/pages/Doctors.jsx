import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import { Search, Filter, Star } from "lucide-react";

export default function Doctors() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [specialization, setSpecialization] = useState("All");
  const [minRating, setMinRating] = useState(0);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const { data } = await axios.get("/profiles/doctors");
        setDoctors(data);
      } catch (error) {
        console.error("Error fetching doctors:", error);
      }
    };
    fetchDoctors();
  }, []);

  const calculateAverageRating = (reviews) => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, curr) => acc + curr.rating, 0);
    return sum / reviews.length;
  };

  const uniqueSpecializations = ["All", ...new Set(doctors.map(d => d.specialization || "General"))];

  const filteredDoctors = doctors.filter(doc => {
    const matchesSearch = doc.user.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpec = specialization === "All" || (doc.specialization || "General") === specialization;
    const avgRating = calculateAverageRating(doc.reviews);
    const matchesRating = avgRating >= minRating;
    return matchesSearch && matchesSpec && matchesRating;
  });

  return (
    <MainLayout>
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-navy-900 dark:text-white tracking-tight">Available Doctors</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Find and book an appointment with our specialists.</p>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white dark:bg-navy-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-navy-700 flex flex-col md:flex-row gap-4">
          
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="Search by doctor's name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 rounded-xl focus:outline-none focus:border-brand-500 dark:text-white transition-colors"
            />
          </div>

          {/* Filters */}
          <div className="flex gap-4">
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 rounded-xl px-3 py-1">
              <Filter className="text-slate-400" size={18} />
              <select 
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                className="bg-transparent border-none outline-none py-1.5 text-slate-700 dark:text-slate-300 font-medium"
              >
                {uniqueSpecializations.map(spec => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 rounded-xl px-3 py-1">
              <Star className="text-yellow-400 fill-yellow-400" size={18} />
              <select 
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="bg-transparent border-none outline-none py-1.5 text-slate-700 dark:text-slate-300 font-medium"
              >
                <option value={0}>Any Rating</option>
                <option value={4}>4+ Stars</option>
                <option value={3}>3+ Stars</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredDoctors.map((doc) => {
            const avgRating = calculateAverageRating(doc.reviews);
            return (
            <div
              key={doc._id}
              className="bg-white dark:bg-navy-800 p-6 rounded-2xl shadow-sm hover:shadow-md border border-slate-100 dark:border-navy-700 transition-all space-y-3 flex flex-col"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center text-xl font-bold shrink-0">
                  {doc.user.name.charAt(0)}
                </div>
                <div>
                  <h2 className="font-semibold text-lg text-navy-900 dark:text-white leading-tight">Dr. {doc.user.name}</h2>
                  <p className="text-brand-600 dark:text-brand-400 text-sm font-medium">{doc.specialization || "General"}</p>
                </div>
              </div>
              
              <div className="pt-2 pb-1 space-y-2 flex-1">
                <div className="flex items-center gap-1 mb-2">
                  <Star className={`size-4 ${avgRating > 0 ? "text-yellow-400 fill-yellow-400" : "text-slate-300 dark:text-slate-600"}`} />
                  <span className="text-sm font-semibold text-navy-900 dark:text-slate-200">
                    {avgRating > 0 ? avgRating.toFixed(1) : "New"}
                  </span>
                  <span className="text-xs text-slate-400">({doc.reviews?.length || 0} reviews)</span>
                </div>
                
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  <span className="font-semibold text-navy-900 dark:text-slate-300">Experience:</span> {doc.experienceYears ? `${doc.experienceYears} years` : "Not specified"}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  <span className="font-semibold text-navy-900 dark:text-slate-300">Consultation:</span> {doc.consultationFee ? `$${doc.consultationFee}` : "Standard"}
                </p>
              </div>

              <div className="flex gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-navy-700">
                <button
                  onClick={() => navigate(`/doctors/${doc.user._id}`)}
                  className="flex-1 bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 py-2.5 rounded-xl hover:bg-brand-100 dark:hover:bg-brand-500/20 transition-colors font-medium text-sm border border-brand-100 dark:border-brand-500/20"
                >
                  View Profile
                </button>
                <button
                  onClick={() =>
                    navigate("/appointments", { state: { doctorId: doc.user._id } })
                  }
                  className="flex-1 bg-slate-900 dark:bg-brand-600 text-white py-2.5 rounded-xl hover:bg-brand-600 dark:hover:bg-brand-500 transition-colors font-medium text-sm"
                >
                  Book Appt
                </button>
              </div>
            </div>
            );
          })}

          {filteredDoctors.length === 0 && (
            <div className="col-span-full py-12 text-center bg-white dark:bg-navy-800 rounded-2xl border border-dashed border-slate-300 dark:border-navy-600">
              <p className="text-slate-500 dark:text-slate-400 font-medium">No doctors match your search criteria.</p>
              <button 
                onClick={() => { setSearchTerm(""); setSpecialization("All"); setMinRating(0); }}
                className="mt-4 text-brand-600 dark:text-brand-400 font-semibold hover:underline"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}