import { useEffect, useState } from "react";
import {
  AlertCircle,
  CloudRain,
  Cpu,
  Grid,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import SampleNoticeBanner from "../components/SampleNoticeBanner";
import { crimeApi } from "../services/api";

const ALGORITHMS = ["Spark MLlib", "Random Forest", "ARIMA"];
const WEATHERS = ["Clear", "Overcast", "Rain", "Heatwave"];
const GRID_CELLS = [
  "ALL",
  "GRID-A1", "GRID-A2", "GRID-A3", "GRID-A4",
  "GRID-B1", "GRID-B2", "GRID-B3", "GRID-B4",
  "GRID-C1", "GRID-C2", "GRID-C3", "GRID-C4",
  "GRID-D1", "GRID-D2", "GRID-D3", "GRID-D4",
];

export default function PredictiveAnalyticsPage({ refreshKey }) {
  const [algorithm, setAlgorithm] = useState("Spark MLlib");
  const [gridCell, setGridCell] = useState("ALL");
  const [weather, setWeather] = useState("Clear");
  const [isHoliday, setIsHoliday] = useState(false);
  const [horizonDays, setHorizonDays] = useState(14);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    crimeApi
      .getForecast({
        algorithm,
        grid_cell: gridCell,
        weather,
        is_holiday: isHoliday,
        horizon_days: horizonDays,
      })
      .then((res) => {
        if (!active) return;
        setData(res);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load simulated forecast.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [algorithm, gridCell, weather, isHoliday, horizonDays, refreshKey]);

  return (
    <div className="space-y-6">
      <SampleNoticeBanner
        variant="warning"
        title="Simulated Spatiotemporal Forecast (Illustrative ML Output)"
        message={
          data?.simulation_notice ||
          "Forecast curves and error metrics below are simulated demonstrations of Spark MLlib, Random Forest, and ARIMA workflows; no live trained ML model is deployed."
        }
      />

      {/* Interactive Forecasting Controls */}
      <div className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            <h2 className="font-display text-base font-semibold text-white">
              Spatiotemporal Demand Forecasting Controls
            </h2>
          </div>
          <span className="font-mono text-xs text-amber-300">Simulated Projections</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase text-slate-400">
              Algorithm
            </label>
            <select
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            >
              {ALGORITHMS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase text-slate-400">
              500m Precinct Cell
            </label>
            <select
              value={gridCell}
              onChange={(e) => setGridCell(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            >
              {GRID_CELLS.map((cell) => (
                <option key={cell} value={cell}>
                  {cell === "ALL" ? "All 500m Grid Cells" : cell}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase text-slate-400">
              Weather Signal
            </label>
            <select
              value={weather}
              onChange={(e) => setWeather(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            >
              {WEATHERS.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase text-slate-400">
              Forecast Horizon
            </label>
            <select
              value={horizonDays}
              onChange={(e) => setHorizonDays(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            >
              <option value={7}>Next 7 Days</option>
              <option value={14}>Next 14 Days</option>
              <option value={21}>Next 21 Days</option>
              <option value={30}>Next 30 Days</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setIsHoliday((v) => !v)}
              className={`w-full rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                isHoliday
                  ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
                  : "border-slate-700 bg-slate-900/80 text-slate-300"
              }`}
            >
              Holiday Signal: {isHoliday ? "Active (1.15x)" : "Regular Day"}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Spatial Partitioning + Temporal Feature Engineering Cards */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-2xl p-5 lg:col-span-5 space-y-3">
          <div className="flex items-center gap-2">
            <Grid className="h-4 w-4 text-blue-400" />
            <h3 className="font-display text-sm font-semibold text-white">
              Spatial Grid Partitioning &amp; Feature Pipeline
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Maps incident coordinates into 500-meter precinct cells and combines temporal &amp; external signals:
          </p>
          <div className="space-y-2 pt-1">
            {(data?.feature_engineering || []).map((f) => (
              <div
                key={f.feature}
                className="rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-xs"
              >
                <p className="font-semibold text-cyan-300">{f.feature}</p>
                <p className="mt-0.5 text-slate-400">{f.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Historical vs Forecast Chart */}
        <div className="glass-card rounded-2xl p-5 lg:col-span-7 flex flex-col">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Historical Trends vs. Simulated Crime Demand ({algorithm})
              </h3>
              <p className="text-xs text-slate-400">
                Recent 14-day baseline followed by {horizonDays}-day simulated projection
              </p>
            </div>
            {data?.illustrative_metrics && (
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className="rounded-lg bg-slate-800 px-2 py-1 text-slate-300">
                  Illustrative MAE: {data.illustrative_metrics.mae}
                </span>
                <span className="rounded-lg bg-emerald-500/15 px-2 py-1 text-emerald-300">
                  R² (Sim): {data.illustrative_metrics.r2_illustrative}
                </span>
              </div>
            )}
          </div>

          <div className="h-80 flex-1">
            {loading ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Computing simulated forecast...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data?.forecast_series || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="date" stroke="#94A3B8" tick={{ fontSize: 10 }} />
                  <YAxis stroke="#94A3B8" tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0F172A",
                      border: "1px solid #334155",
                      borderRadius: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Area
                    type="monotone"
                    dataKey="upper_bound"
                    name="Upper Confidence (Sim)"
                    stroke="none"
                    fill="#06B6D4"
                    fillOpacity={0.14}
                  />
                  <Line
                    type="monotone"
                    dataKey="historical"
                    name="Historical Sample"
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="predicted"
                    name="Predicted Demand (Sim)"
                    stroke="#F59E0B"
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                    dot={{ r: 3 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* High-Risk Time Periods + Predicted Hotspots Table */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-2xl p-5 lg:col-span-6">
          <div className="mb-4 flex items-center gap-2">
            <CloudRain className="h-4 w-4 text-amber-400" />
            <h3 className="font-display text-base font-semibold text-white">
              High-Risk Time Periods (4-Hour Windows)
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.high_risk_windows || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="window" stroke="#94A3B8" tick={{ fontSize: 11 }} />
                <YAxis stroke="#94A3B8" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F172A",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                  }}
                />
                <Bar
                  dataKey="projected_demand"
                  name="Projected Demand (Sim)"
                  fill="#F59E0B"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card overflow-hidden rounded-2xl lg:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-cyan-400" />
              <h3 className="font-display text-base font-semibold text-white">
                Predicted Hotspot Areas (500m Cells)
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
              <Cpu className="h-3.5 w-3.5" /> {algorithm}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-[11px] uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">500m Cell</th>
                  <th className="px-4 py-3">180d Sample</th>
                  <th className="px-4 py-3">Projected ({horizonDays}d)</th>
                  <th className="px-4 py-3">Confidence (Sim)</th>
                  <th className="px-4 py-3">Signal Driver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {(data?.predicted_hotspots || []).map((row) => (
                  <tr key={row.grid_cell} className="hover:bg-slate-800/35">
                    <td className="px-4 py-3 font-mono font-semibold text-cyan-300">
                      {row.grid_cell}
                    </td>
                    <td className="px-4 py-3 text-slate-300">{row.historical_180d}</td>
                    <td className="px-4 py-3 font-semibold text-amber-300">
                      {row.projected_demand}
                    </td>
                    <td className="px-4 py-3 text-emerald-300">{row.confidence_pct}%</td>
                    <td className="px-4 py-3 text-slate-400">{row.signal_driver}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
