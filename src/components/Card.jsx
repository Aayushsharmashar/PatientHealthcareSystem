export default function Card({ icon, title, value, trend, colorClass = "text-brand-600 bg-brand-50" }) {
  return (
    <div className="glass-panel p-6 flex flex-col gap-4 group cursor-pointer hover:shadow-glass-hover hover:-translate-y-1 transition-all duration-300 relative overflow-hidden dark:bg-navy-800 dark:border-navy-700">

      {/* Decorative background gradient */}
      <div className="absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br from-slate-100 to-white dark:from-navy-700 dark:to-navy-800 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700"></div>

      <div className="flex justify-between items-start z-10">
        <div className={`p-3.5 rounded-2xl ${colorClass} shadow-sm dark:bg-opacity-20`}>
          {icon}
        </div>
        {trend && (
          <div className={`px-2.5 py-1 rounded-full text-xs font-bold ${trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-rose-50 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400'}`}>
            {trend}
          </div>
        )}
      </div>

      <div className="z-10 mt-2">
        <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mb-1">{title}</p>
        <h2 className="text-3xl font-bold text-navy-900 dark:text-white tracking-tight">{value}</h2>
      </div>

    </div>
  );
}