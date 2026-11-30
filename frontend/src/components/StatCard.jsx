export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = "blue",
  badge,
  loading = false,
}) {
  const accentMap = {
    blue: {
      ring: "border-blue-500/25 hover:border-blue-400/45",
      iconBg: "bg-blue-500/15 text-blue-400",
      glow: "from-blue-500/15 via-transparent to-transparent",
    },
    cyan: {
      ring: "border-cyan-500/25 hover:border-cyan-400/45",
      iconBg: "bg-cyan-500/15 text-cyan-400",
      glow: "from-cyan-500/15 via-transparent to-transparent",
    },
    emerald: {
      ring: "border-emerald-500/25 hover:border-emerald-400/45",
      iconBg: "bg-emerald-500/15 text-emerald-400",
      glow: "from-emerald-500/15 via-transparent to-transparent",
    },
    amber: {
      ring: "border-amber-500/25 hover:border-amber-400/45",
      iconBg: "bg-amber-500/15 text-amber-400",
      glow: "from-amber-500/15 via-transparent to-transparent",
    },
  };

  const style = accentMap[accent] || accentMap.blue;

  return (
    <div
      className={`glass-card relative overflow-hidden rounded-2xl border p-5 transition-all duration-300 ${style.ring}`}
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${style.glow}`}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {title}
          </p>
          {loading ? (
            <div className="mt-2 h-8 w-24 animate-pulse rounded-lg bg-slate-700/60" />
          ) : (
            <p className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {value}
            </p>
          )}
        </div>
        {Icon && (
          <div className={`rounded-xl p-2.5 ${style.iconBg}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      <div className="relative mt-3 flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">{subtitle}</span>
        {badge && (
          <span className="rounded-full border border-slate-700/80 bg-slate-800/80 px-2 py-0.5 font-mono text-[11px] text-slate-300">
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}
