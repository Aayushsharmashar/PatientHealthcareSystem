import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import { AuthContext } from "../context/AuthContext";
import { Star, Clock, Calendar, ArrowLeft } from "lucide-react";

export default function DoctorProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    fetchDoctor();
  }, [id]);

  const fetchDoctor = async () => {
    try {
      const { data } = await axios.get(`/profiles/doctors/${id}`);
      setDoctor(data);
    } catch (error) {
      console.error("Error fetching doctor:", error);
    } finally {
      setLoading(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!comment) return;
    
    setSubmittingReview(true);
    try {
      await axios.post(`/profiles/doctors/${id}/reviews`, { rating, comment }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setComment("");
      setRating(5);
      fetchDoctor(); // Refresh
    } catch (error) {
      console.error("Error submitting review:", error);
      alert(error.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="p-6 flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
        </div>
      </MainLayout>
    );
  }

  if (!doctor) {
    return (
      <MainLayout>
        <div className="p-6 text-center text-slate-500 dark:text-slate-400">Doctor not found</div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="font-medium">Back</span>
        </button>

        {/* Header Profile Card */}
        <div className="bg-white dark:bg-navy-800 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-navy-700 flex flex-col md:flex-row gap-8 items-start">
          <div className="w-32 h-32 rounded-2xl bg-brand-50 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center text-5xl font-bold shrink-0">
            {doctor.user.name.charAt(0)}
          </div>
          
          <div className="flex-1 space-y-4">
            <div>
              <h1 className="text-3xl font-bold text-navy-900 dark:text-white">Dr. {doctor.user.name}</h1>
              <p className="text-lg text-brand-600 dark:text-brand-400 font-medium">{doctor.specialization}</p>
            </div>
            
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2 bg-slate-50 dark:bg-navy-900 px-4 py-2 rounded-xl border border-slate-100 dark:border-navy-700">
                <Clock className="text-slate-400 dark:text-slate-500" size={18} />
                <span className="font-semibold text-navy-900 dark:text-slate-300">{doctor.experienceYears || 0} Years Experience</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 dark:bg-navy-900 px-4 py-2 rounded-xl border border-slate-100 dark:border-navy-700">
                <span className="font-semibold text-navy-900 dark:text-slate-300">Consultation Fee:</span>
                <span className="text-brand-600 dark:text-brand-400">${doctor.consultationFee || "Standard"}</span>
              </div>
            </div>

            <button
              onClick={() => navigate("/appointments", { state: { doctorId: doctor.user._id } })}
              className="bg-brand-600 hover:bg-brand-700 text-white px-8 py-3 rounded-xl font-medium transition-colors"
            >
              Book Appointment Now
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Details & Reviews */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Qualifications */}
            <div className="bg-white dark:bg-navy-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-navy-700">
              <h2 className="text-xl font-bold text-navy-900 dark:text-white mb-4">Qualifications</h2>
              {doctor.qualifications && doctor.qualifications.length > 0 ? (
                <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-400">
                  {doctor.qualifications.map((q, i) => <li key={i}>{q}</li>)}
                </ul>
              ) : (
                <p className="text-slate-500 dark:text-slate-500">No qualifications listed.</p>
              )}
            </div>

            {/* Reviews Section */}
            <div className="bg-white dark:bg-navy-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-navy-700">
              <h2 className="text-xl font-bold text-navy-900 dark:text-white mb-6">Patient Reviews</h2>
              
              {/* Review Form (Only Patients) */}
              {user?.role === "Patient" && (
                <form onSubmit={submitReview} className="mb-8 bg-slate-50 dark:bg-navy-900 p-5 rounded-2xl border border-slate-100 dark:border-navy-700">
                  <h3 className="font-medium text-navy-900 dark:text-white mb-3">Leave a Review</h3>
                  <div className="flex items-center gap-2 mb-3">
                    {[1,2,3,4,5].map(num => (
                      <Star 
                        key={num} 
                        size={24} 
                        className={`cursor-pointer ${rating >= num ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300 dark:text-slate-600'}`}
                        onClick={() => setRating(num)}
                      />
                    ))}
                  </div>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience with Dr. ${doctor.user.name}..."
                    className="w-full bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700 rounded-xl p-3 text-sm focus:outline-none focus:border-brand-500 dark:text-white mb-3"
                    rows="3"
                    required
                  ></textarea>
                  <button 
                    disabled={submittingReview}
                    className="bg-slate-900 dark:bg-brand-600 text-white px-6 py-2 rounded-xl text-sm font-medium hover:bg-brand-600 dark:hover:bg-brand-500 transition-colors disabled:opacity-50"
                  >
                    {submittingReview ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              )}

              {/* Review List */}
              <div className="space-y-4">
                {doctor.reviews && doctor.reviews.length > 0 ? (
                  doctor.reviews.map((rev, idx) => (
                    <div key={idx} className="border-b border-slate-100 dark:border-navy-700 last:border-0 pb-4 last:pb-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium text-navy-900 dark:text-slate-200">{rev.patient?.name || "Anonymous Patient"}</div>
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={14} className={i < rev.rating ? "fill-yellow-400 text-yellow-400" : "text-slate-300 dark:text-slate-600"} />
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 text-sm">{rev.comment}</p>
                      <p className="text-xs text-slate-400 mt-2">{new Date(rev.createdAt).toLocaleDateString()}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500 dark:text-slate-500 text-center py-4">No reviews yet.</p>
                )}
              </div>
            </div>

          </div>

          {/* Right Column: Availability */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-navy-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-navy-700">
              <h2 className="text-xl font-bold text-navy-900 dark:text-white mb-4 flex items-center gap-2">
                <Calendar className="text-brand-600 dark:text-brand-400" size={24} />
                Availability
              </h2>
              
              {doctor.availability && doctor.availability.length > 0 ? (
                <div className="space-y-3">
                  {doctor.availability.map((av, i) => (
                    <div key={i} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-navy-900 rounded-xl border border-slate-100 dark:border-navy-700">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{av.dayOfWeek}</span>
                      <span className="text-sm text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 px-2 py-1 rounded-md font-medium">
                        {av.startTime} - {av.endTime}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 dark:text-slate-500 text-center py-4 bg-slate-50 dark:bg-navy-900 rounded-xl border border-slate-100 dark:border-navy-700">
                  Schedule not updated.
                </p>
              )}
            </div>
          </div>

        </div>
      </div>
    </MainLayout>
  );
}
