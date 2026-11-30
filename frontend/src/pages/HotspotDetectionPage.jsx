import { useEffect, useState } from "react";
import { AlertCircle, Flame, Layers, MapPin, Shield } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import SampleNoticeBanner from "../components/SampleNoticeBanner";
import { crimeApi } from "../services/api";

const CATEGORIES = ["All", "Theft", "Robbery", "Assault", "Burglary", "Fraud", "Other"];

export default function HotspotDetectionPage({ refreshKey }) {
  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("All");
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [data, setData] = useState(null);
  const [selectedCell, setSelectedCell] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    crimeApi
      .getHotspots({ category, location })
      .then((res) => {
        if (!active) return;
        setData(res);
        const topCell = [...(res.grid_cells || [])].sort(
          (a, b) => b.incident_count - a.incident_count
        )[0];
        setSelectedCell(topCell || null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load hotspot spatial grid.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, location, refreshKey]);

  const zoneOptions = ["All", ...(data?.zone_stats?.map((z) => z.zone) || [])];

  const getCellFill = (intensity) => {
    if (intensity >= 0.72) return "rgba(239, 68, 68, 0.42)";
    if (intensity >= 0.45) return "rgba(245, 158, 11, 0.34)";
    if (intensity >= 0.22) return "rgba(59, 130, 246, 0.26)";
    return "rgba(6, 182, 212, 0.12)";
  };

  return (
    <div className="space-y-6">
      <SampleNoticeBanner
        variant="warning"
        title="Simulated Metro Spatial Grid (Not Live Geographic Coordinates)"
        message={
          data?.map_disclaimer ||
          "Simulated 2km x 2km Metro Precinct Grid partitioned into 500m x 500m spatial cells for Big Data demonstration."
        }
      />

      {/* Filter & Map Layer Controls */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All Crime Categories" : c}
              </option>
            ))}
          </select>

          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            {zoneOptions.map((z) => (
              <option key={z} value={z}>
                {z === "All" ? "All Simulated Zones" : z}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowGrid((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              showGrid
                ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-200"
                : "border-slate-700 bg-slate-900/70 text-slate-400"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            500m Grid Overlay
          </button>
          <button
            onClick={() => setShowHeatmap((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              showHeatmap
                ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
                : "border-slate-700 bg-slate-900/70 text-slate-400"
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            Heatmap Intensity
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Map Grid + Selected Cell Inspector */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="glass-card rounded-2xl p-5 xl:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Simulated City Spatial Hotspot Map (500m Cells)
              </h2>
              <p className="text-xs text-slate-400">
                Click any 500m × 500m precinct cell to inspect local hotspot intensity &amp; patrol units
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-300">
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Critical
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> High
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Moderate
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-500" /> Low
              </span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#080E1C] p-3">
            {loading ? (
              <div className="flex h-96 items-center justify-center text-sm text-slate-400">
                Loading simulated spatial grid...
              </div>
            ) : (
              <svg viewBox="0 0 400 400" className="h-[390px] w-full select-none">
                {/* Simulated Urban Arterial Roads */}
                <g stroke="#1E293B" strokeWidth="1.5" strokeDasharray="4 4">
                  <line x1="0" y1="100" x2="400" y2="100" />
                  <line x1="0" y1="200" x2="400" y2="200" />
                  <line x1="0" y1="300" x2="400" y2="300" />
                  <line x1="100" y1="0" x2="100" y2="400" />
                  <line x1="200" y1="0" x2="200" y2="400" />
                  <line x1="300" y1="0" x2="300" y2="400" />
                </g>

                {/* 500m Spatial Cells (4x4 = 16 cells of 100x100 SVG units) */}
                {(data?.grid_cells || []).map((cell) => {
                  const x = cell.col_idx * 100;
                  const y = cell.row_idx * 100;
                  const isSelected = selectedCell?.grid_cell === cell.grid_cell;
                  return (
                    <g
                      key={cell.grid_cell}
                      onClick={() => setSelectedCell(cell)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x + 2}
                        y={y + 2}
                        width={96}
                        height={96}
                        rx={8}
                        fill={showHeatmap ? getCellFill(cell.intensity) : "rgba(15, 23, 42, 0.45)"}
                        stroke={
                          isSelected
                            ? "#22D3EE"
                            : showGrid
                            ? "rgba(148, 163, 184, 0.25)"
                            : "transparent"
                        }
                        strokeWidth={isSelected ? 2.5 : 1}
                      />
                      {showHeatmap && cell.intensity >= 0.45 && (
                        <circle
                          cx={x + 50}
                          cy={y + 50}
                          r={16 + cell.intensity * 20}
                          fill={cell.intensity >= 0.72 ? "rgba(239,68,68,0.22)" : "rgba(245,158,11,0.18)"}
                        />
                      )}
                      {showGrid && (
                        <>
                          <text
                            x={x + 10}
                            y={y + 20}
                            fill="#CBD5E1"
                            fontSize="10"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {cell.grid_cell}
                          </text>
                          <text
                            x={x + 10}
                            y={y + 86}
                            fill="#94A3B8"
                            fontSize="9"
                            fontFamily="Inter, sans-serif"
                          >
                            {cell.incident_count} incidents
                          </text>
                        </>
                      )}
                    </g>
                  );
                })}

                {/* Simulated Incident Scatter Pins */}
                {(data?.markers || []).map((m) => (
                  <circle
                    key={m.id}
                    cx={m.sim_x * 4}
                    cy={m.sim_y * 4}
                    r={m.severity >= 0.7 ? 3.2 : 2.3}
                    fill={m.severity >= 0.7 ? "#F59E0B" : "#38BDF8"}
                    fillOpacity={0.85}
                  />
                ))}
              </svg>
            )}
          </div>
        </div>

        {/* Cell Inspector + Patrol Insight */}
        <div className="glass-card-glow rounded-2xl p-5 xl:col-span-4 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-cyan-400" />
              <h3 className="font-display text-base font-semibold text-white">
                500m Cell Telemetry
              </h3>
            </div>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 font-mono text-[11px] text-cyan-300">
              Simulated Cell
            </span>
          </div>

          {selectedCell ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-2xl font-bold text-white">
                    {selectedCell.grid_cell}
                  </p>
                  <p className="text-xs text-slate-400">{selectedCell.primary_zone}</p>
                </div>
                <span
                  className={`rounded-xl px-3 py-1 text-xs font-bold ${
                    selectedCell.risk_level === "Critical"
                      ? "bg-rose-500/20 text-rose-300"
                      : selectedCell.risk_level === "High"
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-blue-500/20 text-blue-300"
                  }`}
                >
                  {selectedCell.risk_level} Risk
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <p className="text-slate-400">Sample Incidents</p>
                  <p className="mt-1 font-display text-xl font-bold text-white">
                    {selectedCell.incident_count}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <p className="text-slate-400">Intensity Score</p>
                  <p className="mt-1 font-display text-xl font-bold text-amber-400">
                    {Math.round(selectedCell.intensity * 100)}%
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <p className="text-slate-400">Dominant Offense</p>
                  <p className="mt-1 font-semibold text-cyan-300">
                    {selectedCell.dominant_category}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <p className="text-slate-400">Avg Severity</p>
                  <p className="mt-1 font-mono font-semibold text-slate-100">
                    {selectedCell.avg_severity}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs">
                <div className="flex items-center gap-2 font-semibold text-emerald-300">
                  <Shield className="h-4 w-4" />
                  <span>Suggested Patrol Allocation (Simulated)</span>
                </div>
                <p className="mt-1.5 text-slate-200">
                  Deploy{" "}
                  <span className="font-bold text-white">
                    {selectedCell.recommended_units} patrol unit(s)
                  </span>{" "}
                  covering this 500m × 500m sector during peak evening hours.
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Select a grid cell on the map to inspect details.</p>
          )}
        </div>
      </div>

      {/* Area-Wise Crime Statistics Chart & Table */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-2xl p-5 lg:col-span-6">
          <h3 className="font-display text-base font-semibold text-white">
            Area-Wise Incident Volume
          </h3>
          <p className="mb-4 text-xs text-slate-400">Simulated metro zones compared</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.zone_stats || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="zone_id" stroke="#94A3B8" tick={{ fontSize: 12 }} />
                <YAxis stroke="#94A3B8" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F172A",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                  }}
                />
                <Bar dataKey="incidents" name="Incidents" fill="#3B82F6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card overflow-hidden rounded-2xl lg:col-span-6">
          <div className="border-b border-slate-800 px-5 py-4">
            <h3 className="font-display text-base font-semibold text-white">
              Simulated Precinct Zone Statistics
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-[11px] uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">Zone</th>
                  <th className="px-4 py-3">500m Cells</th>
                  <th className="px-4 py-3">Incidents</th>
                  <th className="px-4 py-3">Top Crime</th>
                  <th className="px-4 py-3">Patrol Units</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {(data?.zone_stats || []).map((z) => (
                  <tr key={z.zone_id} className="hover:bg-slate-800/35">
                    <td className="px-4 py-3 font-medium text-white">
                      <span className="mr-1.5 font-mono text-cyan-400">{z.zone_id}</span>
                      {z.zone}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-300">
                      {z.grid_cells.join(", ")}
                    </td>
                    <td className="px-4 py-3 font-semibold text-amber-300">{z.incidents}</td>
                    <td className="px-4 py-3 text-slate-300">{z.dominant_category}</td>
                    <td className="px-4 py-3 text-emerald-300">{z.assigned_patrol_units} units</td>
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
