import { Bell, Search, LogOut, ChevronDown, Moon, Sun } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

export default function Topbar() {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="bg-white/80 dark:bg-navy-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-navy-800 px-8 py-4 flex justify-between items-center z-10 sticky top-0 transition-colors duration-300">

      {/* Search */}
      <div className="flex items-center gap-3 bg-slate-100/80 dark:bg-navy-800/80 px-4 py-2.5 rounded-xl w-96 border border-slate-200/50 dark:border-navy-700 focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-500 transition-all">
        <Search size={18} className="text-slate-400 dark:text-slate-500" />
        <input
          placeholder="Search patients, appointments..."
          className="bg-transparent outline-none w-full text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-white"
        />
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-6">

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 text-slate-400 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-navy-800 rounded-xl transition-colors"
        >
          {theme === "light" ? <Moon size={22} /> : <Sun size={22} />}
        </button>

        {/* Notifications */}
        <button className="relative p-2 text-slate-400 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-navy-800 rounded-xl transition-colors">
          <Bell size={22} />
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-navy-900"></span>
        </button>

        <div className="w-px h-8 bg-slate-200 dark:bg-navy-700"></div>

        {/* Profile */}
        <div className="flex items-center gap-3 cursor-pointer group">
          <img
            src="https://i.pravatar.cc/150?img=11"
            className="w-10 h-10 rounded-xl object-cover shadow-sm group-hover:shadow transition-shadow"
            alt="Profile"
          />
          <div className="hidden md:block text-left">
            <p className="text-sm font-semibold text-navy-900 dark:text-white leading-none mb-1">{user?.name || "User"}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-none">{user?.role || "Guest"}</p>
          </div>
          <ChevronDown size={16} className="text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300" />
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-50 dark:bg-red-500/10 hover:bg-red-500 text-red-600 dark:text-red-400 hover:text-white px-4 py-2 rounded-xl transition-all duration-300 font-medium text-sm"
        >
          <LogOut size={16} />
          <span className="hidden md:inline">Logout</span>
        </button>

      </div>
    </div>
  );
}