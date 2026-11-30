import { Info, Sparkles } from "lucide-react";

export default function SampleNoticeBanner({
  title = "Sample Demonstration Mode",
  message = "Displaying synthetic demonstration data and simulated Hadoop cluster telemetry.",
  variant = "info",
}) {
  const styles =
    variant === "warning"
      ? "border-amber-500/30 bg-amber-500/10 text-amber-200"
      : "border-cyan-500/30 bg-cyan-500/10 text-cyan-100";

  const Icon = variant === "warning" ? Sparkles : Info;

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-xs sm:text-sm ${styles}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
      <div>
        <span className="font-semibold text-white">{title}: </span>
        <span className="text-slate-300">{message}</span>
      </div>
    </div>
  );
}
