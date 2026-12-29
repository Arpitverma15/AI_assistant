export default function StatCard({ label, value, icon, loading = false }) {
  return (
    <div className="stat-card bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 tracking-wider mb-1.5">{label.toUpperCase()}</p>
          {loading ? (
            <div className="h-8 w-16 bg-slate-800/60 rounded-lg animate-pulse" />
          ) : (
            <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
          )}
        </div>
        <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
          {icon}
        </div>
      </div>
    </div>
  );
}
