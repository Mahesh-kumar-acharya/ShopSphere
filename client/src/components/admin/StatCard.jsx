export default function StatCard({ label, value, sub, tone = "default" }) {
  const tones = {
    default: "text-brand-900",
    accent: "text-accent-600",
    success: "text-emerald-600",
    warning: "text-amber-600",
    danger: "text-red-600",
  };
  return (
    <div className="card p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-brand-400">
        {label}
      </p>
      <p className={`mt-2 text-2xl font-bold ${tones[tone]}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-brand-400">{sub}</p>}
    </div>
  );
}
