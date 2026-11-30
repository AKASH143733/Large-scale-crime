import { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Download,
  Filter,
  MapPin,
  RotateCcw,
  Search,
  Upload,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import SampleNoticeBanner from "../components/SampleNoticeBanner";
import { crimeApi } from "../services/api";

const CATEGORIES = ["All", "Theft", "Robbery", "Assault", "Burglary", "Fraud", "Other"];

export default function CrimeAnalyticsPage({ refreshKey, onOpenUpload }) {
  const [filters, setFilters] = useState({
    category: "All",
    location: "All",
    start_date: "",
    end_date: "",
    search: "",
  });
  const [page, setPage] = useState(1);

  const [stats, setStats] = useState(null);
  const [categoriesData, setCategoriesData] = useState([]);
  const [trendsData, setTrendsData] = useState([]);
  const [recordsData, setRecordsData] = useState({ records: [], total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    Promise.all([
      crimeApi.getStats(filters),
      crimeApi.getCategories(filters),
      crimeApi.getTrends(filters),
      crimeApi.getRecords({ ...filters, page, page_size: 10 }),
    ])
      .then(([st, cat, tr, rec]) => {
        if (!active) return;
        setStats(st);
        setCategoriesData(cat.categories || []);
        setTrendsData(tr.monthly_trends || []);
        setRecordsData(rec);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to fetch filtered crime analytics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters, page, refreshKey]);

  const updateFilter = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setPage(1);
    setFilters({
      category: "All",
      location: "All",
      start_date: "",
      end_date: "",
      search: "",
    });
  };

  const locations = ["All", ...(stats?.available_locations || [])];
  const kpis = stats?.kpis;

  return (
    <div className="space-y-6">
      <SampleNoticeBanner
        title={stats?.dataset?.is_custom_upload ? "Uploaded CSV Analytics" : "Sample Crime Analytics"}
        message="Filter incidents by category, date range, location, or keyword. Export filtered slices to CSV or upload your own dataset."
      />

      {/* Filter Bar */}
      <div className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Filter className="h-4 w-4 text-cyan-400" />
            <span>Interactive Query &amp; Dataset Filters</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
            <button
              onClick={onOpenUpload}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload CSV
            </button>
            <a
              href={crimeApi.getExportUrl(filters)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Download className="h-3.5 w-3.5" />
              Download Filtered CSV
            </a>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = filters.category === cat;
            return (
              <button
                key={cat}
                onClick={() => updateFilter("category", cat)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                    : "border border-slate-700/80 bg-slate-900/60 text-slate-300 hover:border-blue-500/40 hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Location, Date Range, Search */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <select
              value={filters.location}
              onChange={(e) => updateFilter("location", e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/80 py-2 pl-9 pr-3 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
            >
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc === "All" ? "All Locations / Precincts" : loc}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={filters.start_date}
              onChange={(e) => updateFilter("start_date", e.target.value)}
              aria-label="Start date"
              className="w-full rounded-xl border border-slate-700 bg-slate-900/80 py-2 pl-9 pr-3 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={filters.end_date}
              onChange={(e) => updateFilter("end_date", e.target.value)}
              aria-label="End date"
              className="w-full rounded-xl border border-slate-700 bg-slate-900/80 py-2 pl-9 pr-3 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search FIR ID, grid, description..."
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/80 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Filtered Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs text-slate-400">Matching Incidents</p>
          <p className="mt-1 font-display text-2xl font-bold text-white">
            {loading ? "..." : kpis?.total_crime_records ?? 0}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs text-slate-400">Dominant Category</p>
          <p className="mt-1 font-display text-2xl font-bold text-cyan-400">
            {loading ? "..." : kpis?.dominant_category ?? "—"}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs text-slate-400">High-Severity Cases (≥0.7)</p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-400">
            {loading ? "..." : kpis?.high_severity_cases ?? 0}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs text-slate-400">Sample Clearance Rate</p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-400">
            {loading ? "..." : `${kpis?.clearance_rate_pct ?? 0}%`}
          </p>
        </div>
      </div>

      {/* Charts: Bar + Pie + Line */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-display text-base font-semibold text-white">
            Category Frequency (Bar Chart)
          </h3>
          <p className="mb-4 text-xs text-slate-400">Filtered incident counts by offense type</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoriesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="category" stroke="#94A3B8" tick={{ fontSize: 12 }} />
                <YAxis stroke="#94A3B8" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F172A",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                  }}
                />
                <Bar dataKey="count" name="Incidents" radius={[8, 8, 0, 0]}>
                  {categoriesData.map((item) => (
                    <Cell key={item.category} fill={item.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-display text-base font-semibold text-white">
            Category Share (Pie Chart)
          </h3>
          <p className="mb-4 text-xs text-slate-400">Proportional distribution across selected filters</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoriesData.filter((c) => c.count > 0)}
                  dataKey="count"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={95}
                  paddingAngle={3}
                >
                  {categoriesData
                    .filter((c) => c.count > 0)
                    .map((item) => (
                      <Cell key={item.category} fill={item.color} />
                    ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F172A",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Multi-Category Line Chart */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-display text-base font-semibold text-white">
          Category Trend Trajectory (Line Chart)
        </h3>
        <p className="mb-4 text-xs text-slate-400">
          Monthly comparison across Theft, Robbery, Assault, Burglary, and Fraud
        </p>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="month" stroke="#94A3B8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94A3B8" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F172A",
                  border: "1px solid #334155",
                  borderRadius: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Line type="monotone" dataKey="Theft" stroke="#3B82F6" strokeWidth={2.2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Robbery" stroke="#F59E0B" strokeWidth={2.2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Assault" stroke="#EF4444" strokeWidth={2.2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Burglary" stroke="#06B6D4" strokeWidth={2.2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Fraud" stroke="#8B5CF6" strokeWidth={2.2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filtered Records Table */}
      <div className="glass-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-5 py-4">
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Crime Records Explorer
            </h3>
            <p className="text-xs text-slate-400">
              Showing page {recordsData.page || 1} of {recordsData.total_pages || 1} ({recordsData.total} matching rows)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 disabled:opacity-40"
            >
              Prev
            </button>
            <button
              disabled={page >= (recordsData.total_pages || 1)}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Record ID</th>
                <th className="px-4 py-3">Date &amp; Hour</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Precinct Zone</th>
                <th className="px-4 py-3">500m Grid</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {recordsData.records.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                    No crime records match the selected filters.
                  </td>
                </tr>
              ) : (
                recordsData.records.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/35 transition">
                    <td className="px-4 py-3 font-mono text-cyan-300">{r.id}</td>
                    <td className="px-4 py-3 text-slate-300">
                      {r.date} · {String(r.hour).padStart(2, "0")}:00
                    </td>
                    <td className="px-4 py-3 font-medium text-white">{r.category}</td>
                    <td className="px-4 py-3 text-slate-300">{r.zone}</td>
                    <td className="px-4 py-3 font-mono text-slate-300">{r.grid_cell}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
                          r.severity >= 0.7
                            ? "bg-amber-500/15 text-amber-300"
                            : "bg-blue-500/15 text-blue-300"
                        }`}
                      >
                        {r.severity.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-300">{r.status}</td>
                    <td className="max-w-xs truncate px-4 py-3 text-slate-400">{r.description}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
