import { LayoutDashboard, FileText, Plus, Calendar, Users, Clock, ShieldCheck, UploadCloud, MessageCircle, Settings } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Sidebar() {
  const location = useLocation();
  const { user } = useContext(AuthContext);

  const links = [
    { path: "/", name: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { path: "/messages", name: "Messages", icon: <MessageCircle size={20} /> },
    { path: "/appointments", name: "Book Appointment", icon: <Calendar size={20} /> },
    { path: "/my-appointments", name: "My Appointments", icon: <Clock size={20} /> },
    { path: "/doctors", name: "Doctors", icon: <Users size={20} /> },
    { path: "/add", name: "Add Patient", icon: <Plus size={20} /> },
    { path: "/records", name: "Records", icon: <FileText size={20} /> },
    { path: "/profile", name: "Settings", icon: <Settings size={20} /> },
  ];

  if (user?.role === "Patient") {
    links.push({ path: "/upload", name: "Upload Reports", icon: <UploadCloud size={20} /> });
  }

  if (user?.role === "Admin") {
    links.push({ path: "/admin", name: "Admin Panel", icon: <ShieldCheck size={20} /> });
  }

  return (
    <div className="w-72 bg-white dark:bg-navy-900 border-r border-slate-200 dark:border-navy-800 flex flex-col h-screen transition-colors duration-300">
      <div className="p-6 flex items-center gap-3">
        <div className="bg-brand-600 p-2 rounded-xl shadow-md shadow-brand-500/20">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
        </div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white tracking-tight">
          HealthCare<span className="text-brand-600 dark:text-brand-400">Pro</span>
        </h1>
      </div>

      <div className="px-4 py-2 space-y-2 flex-1 overflow-y-auto">
        <p className="px-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4 mt-2">Main Menu</p>
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${isActive ? "bg-slate-900 dark:bg-brand-600 text-white shadow-md shadow-slate-900/20 dark:shadow-brand-500/20" : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-navy-800 hover:text-navy-900 dark:hover:text-white"}`}
            >
              <span className={isActive ? "text-brand-400 dark:text-white" : "text-slate-400 dark:text-slate-500"}>{link.icon}</span>
              {link.name}
            </Link>
          );
        })}
      </div>

      <div className="p-4 m-4 bg-brand-50 dark:bg-navy-800 rounded-2xl border border-brand-100 dark:border-navy-700 transition-colors">
        <h4 className="font-semibold text-brand-900 dark:text-white mb-1">Need Help?</h4>
        <p className="text-sm text-brand-700 dark:text-slate-400 mb-3">Check our docs for new updates.</p>
        <button onClick={() => window.open("https://github.com", "_blank")} className="w-full bg-white dark:bg-navy-900 text-brand-600 dark:text-brand-400 text-sm font-medium py-2.5 rounded-xl shadow-sm hover:shadow hover:bg-brand-500 hover:text-white dark:hover:bg-brand-600 transition-all border border-slate-100 dark:border-navy-700">Documentation</button>
      </div>
    </div>
  );
}