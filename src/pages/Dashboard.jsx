import { useState, useEffect, useContext } from "react";
import axios from "axios";
import MainLayout from "../layout/MainLayout";
import Card from "../components/Card";
import HealthChart from "../components/HealthChart";
import { Calendar, FileText, Activity, Clock, FilePlus, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [timeline, setTimeline] = useState([]);

  useEffect(() => {
    if (user?.role === "Patient") {
      fetchPatientData();
    }
  }, [user]);

  const fetchPatientData = async () => {
    try {
      const [appRes, repRes] = await Promise.all([
        axios.get("/appointments"),
        axios.get("/upload/my-reports")
      ]);

      const appointments = appRes.data.map(app => ({
        id: app._id,
        type: "appointment",
        date: new Date(app.date),
        title: `Appointment with Dr. ${app.doctor?.name || 'Unknown'}`,
        desc: `Status: ${app.status}`,
        icon: <Calendar size={16} />
      }));

      const reports = repRes.data.map(rep => ({
        id: rep._id,
        type: "report",
        date: new Date(rep.createdAt),
        title: `Uploaded Report: ${rep.originalName}`,
        desc: `${(rep.size / 1024).toFixed(1)} KB`,
        icon: <FileText size={16} />
      }));

      const combined = [...appointments, ...reports].sort((a, b) => b.date - a.date);
      setTimeline(combined);
    } catch (error) {
      console.error("Error fetching patient timeline data:", error);
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <MainLayout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-8 max-w-7xl mx-auto"
      >

        {/* Header Section */}
        <motion.div variants={itemVariants} className="flex justify-between items-end flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-navy-900 dark:text-white tracking-tight mb-2">
              Welcome back, {user?.role === "Doctor" ? "Dr. " : ""}{user?.name} <span className="text-2xl inline-block ml-1">👋</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">
              {user?.role === "Patient" ? "Here is an overview of your health journey." : "Here's what's happening with your patients today."}
            </p>
          </div>
          {user?.role !== "Patient" && (
            <button
              onClick={() => navigate("/add")}
              className="btn-primary flex items-center gap-2"
            >
              <FilePlus size={18} />
              <span>New Patient</span>
            </button>
          )}
        </motion.div>

        {/* Stats Cards */}
        {user?.role !== "Patient" ? (
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card icon={<Calendar size={24} />} title="Today's Appointments" value="12" trend="+2" colorClass="bg-blue-50 text-blue-600" />
            <Card icon={<FileText size={24} />} title="Total Patients" value="1,482" trend="+15%" colorClass="bg-brand-50 text-brand-600" />
            <Card icon={<Activity size={24} />} title="Avg. Health Score" value="87%" trend="+3%" colorClass="bg-emerald-50 text-emerald-600" />
            <Card icon={<Clock size={24} />} title="Wait Time" value="14m" trend="-2m" colorClass="bg-purple-50 text-purple-600" />
          </motion.div>
        ) : (
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card icon={<Calendar size={24} />} title="Upcoming Appointments" value={timeline.filter(t => t.type === 'appointment' && t.date > new Date()).length.toString()} colorClass="bg-blue-50 text-blue-600" />
            <Card icon={<FileText size={24} />} title="Medical Reports" value={timeline.filter(t => t.type === 'report').length.toString()} colorClass="bg-brand-50 text-brand-600" />
            <Card icon={<Activity size={24} />} title="Health Score" value="92%" colorClass="bg-emerald-50 text-emerald-600" />
          </motion.div>
        )}

        {/* Chart + Upcoming / Timeline */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Chart Section */}
          <div className="lg:col-span-2 glass-panel p-6 dark:bg-navy-800 dark:border-navy-700">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                {user?.role === "Patient" ? "My Health Vitals" : "Patient Recovery Overview"}
              </h2>
              <select className="bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 text-sm rounded-lg px-3 py-1.5 outline-none focus:border-brand-500">
                <option>This Week</option>
                <option>This Month</option>
                <option>This Year</option>
              </select>
            </div>
            <div className="h-[300px] w-full mt-4">
              <HealthChart />
            </div>
          </div>

          {/* Right Panel: Doctor (Next Patient) vs Patient (Health Timeline) */}
          <div className="glass-panel overflow-hidden relative flex flex-col dark:bg-navy-800 dark:border-navy-700 h-[400px]">
            <div className="h-1.5 bg-gradient-to-r from-brand-500 to-blue-500 absolute top-0 left-0 w-full"></div>
            
            {user?.role !== "Patient" ? (
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-6 mt-2">
                  <h2 className="text-lg font-bold text-navy-900 dark:text-white">Next Patient</h2>
                  <span className="bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold px-2.5 py-1 rounded-full animate-pulse">
                    In 15 mins
                  </span>
                </div>

                <div className="flex items-center gap-4 mb-6 bg-slate-50 dark:bg-navy-900 p-4 rounded-xl border border-slate-100 dark:border-navy-700">
                  <img src="https://i.pravatar.cc/150?img=32" alt="Patient" className="w-14 h-14 rounded-xl object-cover shadow-sm" />
                  <div>
                    <h3 className="text-lg font-bold text-navy-900 dark:text-white leading-tight">Sarah Jenkins</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">General Checkup</p>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-navy-700">
                    <span className="text-slate-500 dark:text-slate-400 text-sm">Time</span>
                    <span className="text-navy-900 dark:text-slate-200 font-semibold text-sm">10:30 AM - 11:00 AM</span>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-navy-700">
                    <span className="text-slate-500 dark:text-slate-400 text-sm">Last Visit</span>
                    <span className="text-navy-900 dark:text-slate-200 font-semibold text-sm">12 Feb, 2024</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400 text-sm">Condition</span>
                    <span className="text-brand-600 dark:text-brand-400 font-semibold text-sm bg-brand-50 dark:bg-brand-500/10 px-2 py-0.5 rounded">Hypertension</span>
                  </div>
                </div>

                <button onClick={() => navigate("/records")} className="mt-auto w-full btn-primary flex justify-center items-center gap-2">
                  <span>View Full Profile</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            ) : (
              <div className="p-6 flex-1 flex flex-col h-full">
                <h2 className="text-lg font-bold text-navy-900 dark:text-white mb-6 mt-2">Health Timeline</h2>
                
                <div className="flex-1 overflow-y-auto pr-2 space-y-6 relative">
                  {/* Timeline vertical line */}
                  <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-slate-200 dark:bg-navy-700 z-0"></div>

                  {timeline.length > 0 ? timeline.map((item, idx) => (
                    <div key={item.id + idx} className="relative z-10 flex gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-4 border-white dark:border-navy-800 ${item.type === 'appointment' ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400' : 'bg-brand-100 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400'}`}>
                        {item.icon}
                      </div>
                      <div className="bg-slate-50 dark:bg-navy-900 p-3 rounded-xl border border-slate-100 dark:border-navy-700 flex-1">
                        <p className="text-xs text-slate-400 font-medium mb-1">{item.date.toLocaleDateString()}</p>
                        <h4 className="text-sm font-semibold text-navy-900 dark:text-white leading-tight mb-1">{item.title}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center text-slate-400 py-10">No health history found.</div>
                  )}
                </div>
              </div>
            )}
          </div>

        </motion.div>

      </motion.div>
    </MainLayout>
  );
}