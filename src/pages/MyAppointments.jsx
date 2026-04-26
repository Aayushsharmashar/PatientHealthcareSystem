import { useState, useEffect, useContext } from "react";
import axios from "axios";
import MainLayout from "../layout/MainLayout";
import { Calendar, Clock, User, CheckCircle, XCircle } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const { data } = await axios.get("/appointments");
        setAppointments(data);
      } catch (error) {
        console.error("Error fetching appointments:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case "Confirmed":
        return "bg-emerald-100 text-emerald-700";
      case "Pending":
        return "bg-amber-100 text-amber-700";
      case "Completed":
        return "bg-blue-100 text-blue-700";
      case "Cancelled":
        return "bg-rose-100 text-rose-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Confirmed":
      case "Completed":
        return <CheckCircle size={16} className="mr-1" />;
      case "Cancelled":
        return <XCircle size={16} className="mr-1" />;
      default:
        return <Clock size={16} className="mr-1" />;
    }
  };

  // Group appointments into upcoming and history
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = appointments.filter(app => {
    const appDate = new Date(app.date);
    return appDate >= today && ["Pending", "Confirmed"].includes(app.status);
  });

  const history = appointments.filter(app => {
    const appDate = new Date(app.date);
    return appDate < today || ["Completed", "Cancelled"].includes(app.status);
  });

  const renderAppointmentCard = (app) => (
    <div key={app._id} className="bg-white dark:bg-navy-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-navy-700 hover:shadow-md transition-all">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-500/20 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold">
            {user?.role === "Patient" ? app.doctor?.name?.charAt(0) : app.patient?.name?.charAt(0)}
          </div>
          <div>
            <h3 className="font-bold text-navy-900 dark:text-white">
              {user?.role === "Patient" ? `Dr. ${app.doctor?.name}` : app.patient?.name}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {user?.role === "Patient" ? "Doctor" : "Patient"}
            </p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center ${getStatusColor(app.status)} dark:bg-opacity-20`}>
          {getStatusIcon(app.status)}
          {app.status}
        </span>
      </div>

      <div className="space-y-3 bg-slate-50 dark:bg-navy-900 p-4 rounded-xl border border-slate-100 dark:border-navy-700">
        <div className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
          <Calendar size={16} className="text-brand-500 dark:text-brand-400" />
          <span className="font-medium">{new Date(app.date).toLocaleDateString("en-US", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
          <Clock size={16} className="text-brand-500 dark:text-brand-400" />
          <span className="font-medium">{app.timeSlot}</span>
        </div>
        <div className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
          <User size={16} className="text-brand-500 dark:text-brand-400 mt-0.5" />
          <span>
            <span className="font-medium text-slate-900 dark:text-white">Reason: </span>
            {app.reasonForVisit}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <MainLayout>
      <div className="p-6 max-w-5xl mx-auto space-y-8">
        
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold text-navy-900 dark:text-white tracking-tight">My Appointments</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your upcoming visits and view past history.</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600 dark:border-brand-400"></div>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Upcoming Section */}
            <section>
              <h2 className="text-xl font-bold text-navy-900 dark:text-white mb-4 flex items-center gap-2">
                <span className="w-2 h-6 bg-brand-500 rounded-full inline-block"></span>
                Upcoming Appointments
              </h2>
              {upcoming.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {upcoming.map(renderAppointmentCard)}
                </div>
              ) : (
                <div className="bg-white dark:bg-navy-800 border border-dashed border-slate-300 dark:border-navy-600 rounded-2xl p-8 text-center">
                  <p className="text-slate-500 dark:text-slate-400 mb-4">You have no upcoming appointments.</p>
                </div>
              )}
            </section>

            {/* History Section */}
            <section>
              <h2 className="text-xl font-bold text-navy-900 dark:text-white mb-4 flex items-center gap-2">
                <span className="w-2 h-6 bg-slate-300 dark:bg-navy-600 rounded-full inline-block"></span>
                Past History
              </h2>
              {history.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 opacity-75">
                  {history.map(renderAppointmentCard)}
                </div>
              ) : (
                <div className="bg-white dark:bg-navy-800 border border-dashed border-slate-300 dark:border-navy-600 rounded-2xl p-8 text-center">
                  <p className="text-slate-500 dark:text-slate-400">No past history found.</p>
                </div>
              )}
            </section>
          </div>
        )}

      </div>
    </MainLayout>
  );
}
