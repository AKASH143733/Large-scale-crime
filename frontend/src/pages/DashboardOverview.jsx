import { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Database,
  Flame,
  HardDrive,
  Server,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import StatCard from "../components/StatCard";
import SampleNoticeBanner from "../components/SampleNoticeBanner";
import { crimeApi } from "../services/api";

export default function DashboardOverview({ refreshKey }) {
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [trends, setTrends] = useState({
    monthly_trends: [],
    hourly_patterns: [],
    location_distribution: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      crimeApi.getStats({}),
      crimeApi.getCategories({}),
      crimeApi.getTrends({}),
    ])
      .then(([statsRes, catRes, trendRes]) => {
        if (!active) return;
        setStats(statsRes);
        setCategories(catRes.categories || []);
        setTrends(trendRes);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load dashboard overview.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const kpis = stats?.kpis;
  const cluster = stats?.cluster;
  const processing = stats?.processing;
  const dataset = stats?.dataset;

  return (
    <div className="space-y-6">
      <SampleNoticeBanner
        title={
          dataset?.is_custom_upload
            ? `Active Uploaded Dataset (${dataset.source_label})`
            : "Sample Demonstration Dataset"
        }
        message={
          dataset?.is_custom_upload
            ? "Incident charts reflect your uploaded CSV records. Hadoop cluster status and demand forecasts remain simulated architectural outputs."
            : "All crime totals, trends, hotspot counts, and Hadoop cluster metrics shown below use synthetic demonstration data rather than live law enforcement feeds."
        }
      />

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* 6 Required Overview KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Crime Records"
          value={kpis ? kpis.total_crime_records.toLocaleString() : "—"}
          subtitle={dataset?.is_custom_upload ? "Uploaded CSV rows" : "Sample 180-day archive"}
          badge="HDFS Ingest"
          icon={Database}
          accent="blue"
          loading={loading}
        />
        <StatCard
          title="Crime Cases Analyzed"
          value={kpis ? kpis.cases_analyzed.toLocaleString() : "—"}
          subtitle={`Clearance rate: ${kpis?.clearance_rate_pct ?? 0}% (Sample)`}
          badge="Hive / Pig"
          icon={CheckCircle2}
          accent="cyan"
          loading={loading}
        />
        <StatCard
          title="Active Crime Hotspots"
          value={kpis ? kpis.active_hotspots : "—"}
          subtitle="500m × 500m high-density cells"
          badge="Spatial Grid"
          icon={Flame}
          accent="amber"
          loading={loading}
        />
        <StatCard
          title="Predicted Crime Demand"
          value={kpis ? `${kpis.predicted_crime_demand_30d} / 30d` : "—"}
          subtitle="Simulated Spark MLlib projection"
          badge="Forecast"
          icon={TrendingUp}
          accent="emerald"
          loading={loading}
        />
        <StatCard
          title="Data Processing Status"
          value={processing?.overall_status || "Completed"}
          subtitle={`4-stage ETL · ${processing?.records_processed ?? 0} records`}
          badge={`Run #${processing?.run_count ?? 1}`}
          icon={Activity}
          accent="cyan"
          loading={loading}
        />
        <StatCard
          title="Hadoop Cluster Status"
          value={cluster?.hdfs_status || "Healthy (Simulated)"}
          subtitle={`${cluster?.active_datanodes ?? 6}/${cluster?.total_datanodes ?? 6} DataNodes · ${cluster?.yarn_vcores_used ?? 28}/${cluster?.yarn_vcores_total ?? 48} vCores`}
          badge="YARN Active"
          icon={Server}
          accent="emerald"
          loading={loading}
        />
      </div>

      {/* Primary Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Crime Distribution by Category */}
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Crime Distribution by Category
              </h2>
              <p className="text-xs text-slate-400">Sample incident volume across 6 classifications</p>
            </div>
            <span className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-mono text-[11px] text-slate-300">
              Sample Data
            </span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categories} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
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
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {categories.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Crime Trends Over Time */}
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Crime Trends Over Time
              </h2>
              <p className="text-xs text-slate-400">Monthly incident volume trajectory (sample archive)</p>
            </div>
            <span className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-mono text-[11px] text-cyan-300">
              Monthly Series
            </span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends.monthly_trends} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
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
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Total Incidents"
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  fill="url(#trendFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Crime Distribution by Location */}
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Crime Distribution by Location
              </h2>
              <p className="text-xs text-slate-400">Simulated metro zones ranked by incident count</p>
            </div>
            <span className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-mono text-[11px] text-slate-300">
              8 Zones
            </span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={trends.location_distribution}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis type="number" stroke="#94A3B8" tick={{ fontSize: 11 }} />
                <YAxis
                  dataKey="location"
                  type="category"
                  width={138}
                  stroke="#94A3B8"
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F172A",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                  }}
                />
                <Bar dataKey="count" name="Incidents" fill="#06B6D4" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hourly Crime Patterns */}
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Hourly Crime Patterns (24-Hour Cycle)
              </h2>
              <p className="text-xs text-slate-400">Peak demand window around {kpis?.peak_hour || "20:00"}</p>
            </div>
            <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] text-amber-300">
              Temporal Signal
            </span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends.hourly_patterns} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="hourFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="hour" stroke="#94A3B8" interval={2} tick={{ fontSize: 11 }} />
                <YAxis stroke="#94A3B8" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F172A",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="incidents"
                  name="Incidents"
                  stroke="#F59E0B"
                  strokeWidth={2.2}
                  fill="url(#hourFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Simulated Hadoop Cluster Telemetry Footer */}
      {cluster && (
        <div className="glass-card rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-blue-400" />
              <h3 className="font-display text-sm font-semibold text-white">
                Cluster Resource Snapshot
              </h3>
            </div>
            <span className="font-mono text-xs text-cyan-400">{cluster.mode_label}</span>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
              <p className="text-slate-400">NameNode Endpoint</p>
              <p className="mt-1 font-mono font-semibold text-slate-100">{cluster.namenode}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
              <p className="text-slate-400">HDFS Storage Utilization</p>
              <p className="mt-1 font-mono font-semibold text-cyan-300">
                {cluster.hdfs_used_tb} TB / {cluster.hdfs_capacity_tb} TB ({cluster.block_size_mb} MB blocks)
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
              <p className="text-slate-400">YARN Resource Allocation</p>
              <p className="mt-1 font-mono font-semibold text-emerald-300">
                {cluster.yarn_vcores_used} / {cluster.yarn_vcores_total} vCores · RF {cluster.replication_factor}x
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
              <p className="text-slate-400">Spark Executors</p>
              <p className="mt-1 font-mono font-semibold text-blue-300">
                {cluster.spark_executors} Containers Ready
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
