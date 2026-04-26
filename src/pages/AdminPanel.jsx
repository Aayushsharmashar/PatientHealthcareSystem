import { useState, useEffect, useContext } from "react";
import axios from "axios";
import MainLayout from "../layout/MainLayout";
import { AuthContext } from "../context/AuthContext";
import { Users, Calendar, ShieldCheck, Trash2 } from "lucide-react";

export default function AdminPanel() {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("users"); // users, appointments
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeTab === "users") fetchUsers();
    else if (activeTab === "appointments") fetchAppointments();
  }, [activeTab]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("/admin/users", {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("/admin/appointments", {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setAppointments(data);
    } catch (error) {
      console.error("Error fetching appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user and all associated data?")) return;
    
    try {
      await axios.delete(`/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchUsers(); // Refresh
    } catch (error) {
      console.error("Error deleting user:", error);
      alert(error.response?.data?.message || "Failed to delete user");
    }
  };

  return (
    <MainLayout>
      <div className="p-6 space-y-6">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-navy-900 dark:text-white tracking-tight flex items-center gap-2">
              <ShieldCheck className="text-brand-600 dark:text-brand-400" />
              Admin Dashboard
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage users, doctors, and system appointments.</p>
          </div>
          
          <div className="flex bg-white dark:bg-navy-800 p-1 rounded-xl shadow-sm border border-slate-200 dark:border-navy-700">
            <button
              onClick={() => setActiveTab("users")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${activeTab === "users" ? "bg-slate-900 dark:bg-brand-600 text-white" : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-navy-900"}`}
            >
              <Users size={16} /> Users
            </button>
            <button
              onClick={() => setActiveTab("appointments")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${activeTab === "appointments" ? "bg-slate-900 dark:bg-brand-600 text-white" : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-navy-900"}`}
            >
              <Calendar size={16} /> Appointments
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-white dark:bg-navy-800 rounded-3xl shadow-sm border border-slate-200 dark:border-navy-700 overflow-hidden">
          {loading ? (
            <div className="p-12 flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
            </div>
          ) : activeTab === "users" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-navy-900/50 border-b border-slate-200 dark:border-navy-700">
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Joined</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-navy-700">
                  {users.map(u => (
                    <tr key={u._id} className="hover:bg-slate-50/50 dark:hover:bg-navy-900/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-navy-900 dark:text-white">{u.name}</td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{u.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          u.role === 'Admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400' :
                          u.role === 'Doctor' ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-400' :
                          'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-500 text-sm">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-right">
                        {u.role !== 'Admin' && (
                          <button 
                            onClick={() => deleteUser(u._id)}
                            className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                            title="Delete User"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">No users found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-navy-900/50 border-b border-slate-200 dark:border-navy-700">
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Patient</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Doctor</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Date/Time</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-navy-700">
                  {appointments.map(apt => (
                    <tr key={apt._id} className="hover:bg-slate-50/50 dark:hover:bg-navy-900/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-navy-900 dark:text-white">{apt.patient?.name || 'Unknown'}</td>
                      <td className="px-6 py-4 font-medium text-brand-600 dark:text-brand-400">Dr. {apt.doctor?.name || 'Unknown'}</td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                        {new Date(apt.date).toLocaleDateString()} <span className="text-slate-400 mx-1">|</span> {apt.time}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          apt.status === 'Completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' :
                          apt.status === 'Cancelled' ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400' :
                          'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
                        }`}>
                          {apt.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {appointments.length === 0 && (
                    <tr><td colSpan="4" className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">No appointments found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </MainLayout>
  );
}
