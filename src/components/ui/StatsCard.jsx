const StatsCard = ({
  title,
  value,
  icon,
  change = "+12%",
  positive = true,
  subtitle = "from last month",
}) => {
  return (
    <div className="bg-white border border-rose-100/30 rounded-2xl p-6 shadow-sm hover:shadow-md hover:shadow-rose-500/5 hover:-translate-y-0.5 transition-all duration-300">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {title}
          </p>

          <h2 className="text-3xl font-extrabold text-slate-800 mt-2">
            {value}
          </h2>
        </div>

        <div className="h-12 w-12 rounded-xl bg-rose-50/40 border border-rose-100/40 flex items-center justify-center shrink-0 shadow-sm">
          {icon}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2">
        <span
          className={`text-sm font-semibold ${positive
            ? "text-emerald-600"
            : "text-rose-500"
            }`}
        >
          {change}
        </span>

        <span className="text-sm text-slate-500">
          {subtitle}
        </span>
      </div>
    </div>
  );
}

export default StatsCard;