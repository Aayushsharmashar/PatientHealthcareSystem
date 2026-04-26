import { useState, useEffect, useContext } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import MainLayout from "../layout/MainLayout";
import { AuthContext } from "../context/AuthContext";
import { User, Mail, Phone, MapPin, Award, Save, Camera, HeartPulse, Calendar } from "lucide-react";

export default function Profile() {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    address: "",
    specialization: "",
    experienceYears: "",
    bloodGroup: "",
    gender: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await axios.get("/profiles/me");
      setFormData({
        name: data.user?.name || "",
        email: data.user?.email || "",
        phoneNumber: data.phoneNumber || "",
        address: data.address || "",
        specialization: data.specialization || "",
        experienceYears: data.experienceYears || "",
        bloodGroup: data.bloodGroup || "",
        gender: data.gender || "",
      });
    } catch (error) {
      toast.error("Failed to fetch profile");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put("/profiles/me", formData);
      toast.success("Profile updated successfully! ✅");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile ❌");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <MainLayout>
      <div className="flex justify-center items-center h-screen -mt-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600 dark:border-brand-400"></div>
      </div>
    </MainLayout>
  );

  return (
    <MainLayout>
      <div className="p-6 max-w-5xl mx-auto space-y-8">
        
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold text-navy-900 dark:text-white tracking-tight mb-2">Profile Settings</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Manage your personal information and account security.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Profile Header Card */}
          <div className="bg-white dark:bg-navy-800 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-navy-700 flex flex-col md:flex-row items-center gap-8">
            <div className="relative group">
              <div className="w-32 h-32 rounded-3xl bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center text-brand-600 dark:text-brand-400 text-4xl font-bold border-2 border-brand-100 dark:border-brand-500/20">
                {formData.name.charAt(0)}
              </div>
              <button type="button" className="absolute -bottom-2 -right-2 p-2.5 bg-slate-900 dark:bg-brand-600 text-white rounded-xl shadow-lg border-2 border-white dark:border-navy-800 hover:scale-110 transition-transform">
                <Camera size={18} />
              </button>
            </div>
            <div className="text-center md:text-left space-y-1">
              <h3 className="text-2xl font-bold text-navy-900 dark:text-white">{formData.name}</h3>
              <p className="text-brand-600 dark:text-brand-400 font-semibold">{user?.role} Account</p>
              <p className="text-slate-400 dark:text-slate-500 text-sm">Member since {new Date().getFullYear()}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Account Info */}
            <div className="bg-white dark:bg-navy-800 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-navy-700 space-y-6">
              <h2 className="text-lg font-bold text-navy-900 dark:text-white flex items-center gap-2 border-b border-slate-50 dark:border-navy-700 pb-4">
                <Mail size={20} className="text-brand-500" /> 
                Account Details
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Full Name</label>
                  <input
                    type="text"
                    required
                    className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 transition-all"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 transition-all"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="bg-white dark:bg-navy-800 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-navy-700 space-y-6">
              <h2 className="text-lg font-bold text-navy-900 dark:text-white flex items-center gap-2 border-b border-slate-50 dark:border-navy-700 pb-4">
                <Phone size={20} className="text-brand-500" /> 
                Contact Information
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+91 9876543210"
                    className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 transition-all"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Address</label>
                  <input
                    type="text"
                    placeholder="City, State, Zip"
                    className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 transition-all"
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Role Specific Info */}
          <div className="bg-white dark:bg-navy-800 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-navy-700 space-y-6">
            <h2 className="text-lg font-bold text-navy-900 dark:text-white flex items-center gap-2 border-b border-slate-50 dark:border-navy-700 pb-4">
              {user?.role === "Doctor" ? <Award size={20} className="text-brand-500" /> : <HeartPulse size={20} className="text-brand-500" />}
              {user?.role === "Doctor" ? "Professional Information" : "Health Information"}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {user?.role === "Doctor" ? (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Specialization</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 transition-all"
                      value={formData.specialization}
                      onChange={(e) => setFormData({...formData, specialization: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Years of Experience</label>
                    <input
                      type="number"
                      className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 transition-all"
                      value={formData.experienceYears}
                      onChange={(e) => setFormData({...formData, experienceYears: e.target.value})}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Blood Group</label>
                    <select
                      className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 transition-all"
                      value={formData.bloodGroup}
                      onChange={(e) => setFormData({...formData, bloodGroup: e.target.value})}
                    >
                      <option value="">Select</option>
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Gender</label>
                    <select
                      className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 transition-all"
                      value={formData.gender}
                      onChange={(e) => setFormData({...formData, gender: e.target.value})}
                    >
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="submit"
              disabled={saving}
              className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-4 px-12 rounded-2xl transition-all shadow-lg shadow-brand-500/30 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1 active:translate-y-0"
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Saving...
                </span>
              ) : (
                <><Save size={20} /> Update Profile</>
              )}
            </button>
          </div>

        </form>
      </div>
    </MainLayout>
  );
}
