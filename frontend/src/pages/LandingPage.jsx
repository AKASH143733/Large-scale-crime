import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Cpu,
  Database,
  GitBranch,
  Layers,
  MapPin,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { crimeApi } from "../services/api";

const TECH_BADGES = [
  "Apache Hadoop",
  "HDFS",
  "YARN",
  "MapReduce",
  "Apache Spark",
  "Apache Hive",
  "Apache Pig",
  "Apache Sqoop",
  "Apache Flume",
  "Apache HBase",
];

const CAPABILITIES = [
  {
    title: "Distributed HDFS Ingestion",
    desc: "Bulk JDBC import via Sqoop and event streaming via Flume into 128 MB replicated HDFS blocks.",
    icon: Database,
    to: "/pipeline",
    color: "text-blue-400 bg-blue-500/15",
  },
  {
    title: "500m Spatial Hotspot Grid",
    desc: "Partition incident coordinates into 500-meter precinct cells to isolate high-intensity crime zones.",
    icon: MapPin,
    to: "/hotspots",
    color: "text-cyan-400 bg-cyan-500/15",
  },
  {
    title: "Spatiotemporal ML Forecasting",
    desc: "Evaluate Random Forest, ARIMA, and Spark MLlib demand projections using temporal & weather signals.",
    icon: TrendingUp,
    to: "/predictive",
    color: "text-emerald-400 bg-emerald-500/15",
  },
  {
    title: "End-to-End Ecosystem Topology",
    desc: "Inspect how NameNode, YARN ResourceManager, Hive, Pig, HBase, and Spark collaborate.",
    icon: Layers,
    to: "/architecture",
    color: "text-amber-400 bg-amber-500/15",
  },
];

export default function LandingPage() {
  const [previewTrends, setPreviewTrends] = useState([]);
  const [kpis, setKpis] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([crimeApi.getTrends({}), crimeApi.getStats({})])
      .then(([trendRes, statRes]) => {
        if (!active) return;
        setPreviewTrends(trendRes.hourly_patterns?.slice(12, 24) || []);
        setKpis(statRes.kpis);
      })
      .catch(() => {
        // Fallback visual data if backend hasn't started yet
        if (!active) return;
        setPreviewTrends([
          { hour: "14:00", incidents: 28 },
          { hour: "16:00", incidents: 36 },
          { hour: "18:00", incidents: 48 },
          { hour: "20:00", incidents: 61 },
          { hour: "22:00", incidents: 54 },
          { hour: "23:00", incidents: 39 },
        ]);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-10 pb-8">
      {/* Hero Section */}
      <section className="glass-card-glow relative overflow-hidden rounded-3xl border border-blue-500/25 p-6 sm:p-10 lg:p-12">
        {/* Animated Grid + Glowing Blobs */}
        <div className="grid-backdrop pointer-events-none absolute inset-0 opacity-70" />
        <div className="animate-pulse-slow pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="animate-pulse-slow pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />

        {/* Animated SVG Network Rings */}
        <svg
          className="pointer-events-none absolute right-6 top-6 hidden h-64 w-64 opacity-25 lg:block"
          viewBox="0 0 240 240"
          fill="none"
        >
          <circle
            cx="120"
            cy="120"
            r="96"
            stroke="#3B82F6"
            strokeWidth="1.2"
            className="animate-flow-dash"
          />
          <circle
            cx="120"
            cy="120"
            r="64"
            stroke="#06B6D4"
            strokeWidth="1.2"
            className="animate-flow-dash"
          />
          <line x1="24" y1="120" x2="216" y2="120" stroke="#3B82F6" strokeOpacity="0.35" />
          <line x1="120" y1="24" x2="120" y2="216" stroke="#06B6D4" strokeOpacity="0.35" />
        </svg>

        <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              Distributed Law Enforcement Intelligence Platform · Sample Demo Environment
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:leading-[1.12]">
                Crime Intelligence &amp;{" "}
                <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
                  Big Data Analytics
                </span>
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Transforming Large-Scale Crime Records into Actionable Intelligence Using Apache Hadoop.
              </p>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-400">
                Built for large-scale crime data processing, 500-meter spatial hotspot detection,
                and spatiotemporal demand forecasting across HDFS, YARN, MapReduce, Hive, Pig,
                HBase, and Apache Spark MLlib.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:brightness-110"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/analytics"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600/80 bg-[#151F32]/90 px-6 py-3 text-sm font-semibold text-slate-100 transition hover:border-cyan-400/60 hover:bg-slate-800"
              >
                <BarChart3 className="h-4 w-4 text-cyan-400" />
                Explore Analytics
              </Link>
              <Link
                to="/architecture"
                className="inline-flex items-center gap-2 rounded-xl border border-transparent px-4 py-3 text-sm font-medium text-slate-300 transition hover:text-cyan-300"
              >
                <GitBranch className="h-4 w-4" />
                View Hadoop Topology
              </Link>
            </div>

            {/* Tech Stack Badges */}
            <div className="pt-2">
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                Apache Hadoop Ecosystem &amp; Analytics Stack
              </p>
              <div className="flex flex-wrap gap-2">
                {TECH_BADGES.map((badge) => (
                  <span
                    key={badge}
                    className="rounded-lg border border-slate-700/80 bg-slate-900/75 px-2.5 py-1 font-mono text-xs text-slate-200 transition hover:border-blue-500/50 hover:text-cyan-300"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Visualization Graphic Card */}
          <div className="lg:col-span-5">
            <div className="glass-card animate-float-slow rounded-2xl border border-slate-700/70 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-cyan-400" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                    Temporal Crime Signal (Sample)
                  </span>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                  HDFS Ready
                </span>
              </div>

              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={previewTrends}>
                    <defs>
                      <linearGradient id="heroGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.55} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="hour"
                      stroke="#64748B"
                      tick={{ fontSize: 10, fill: "#94A3B8" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0F172A",
                        border: "1px solid #334155",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="incidents"
                      stroke="#06B6D4"
                      strokeWidth={2.5}
                      fill="url(#heroGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <p className="text-[11px] text-slate-400">Sample Records</p>
                  <p className="mt-1 font-display text-lg font-bold text-white">
                    {kpis?.total_crime_records ?? 720}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <p className="text-[11px] text-slate-400">Grid Cell Size</p>
                  <p className="mt-1 font-display text-lg font-bold text-cyan-400">500m</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <p className="text-[11px] text-slate-400">Peak Window</p>
                  <p className="mt-1 font-display text-lg font-bold text-amber-400">
                    {kpis?.peak_hour ?? "20:00"}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 px-3 py-2 text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  Modular Spark &amp; Hadoop Adapter
                </span>
                <span className="font-mono text-cyan-400">Sample Demo</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capability Pillars */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              Operational Intelligence Modules
            </h2>
            <p className="text-sm text-slate-400">
              Navigate directly into any analytics, architecture, or forecasting workspace.
            </p>
          </div>
          <Link
            to="/about"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
          >
            <Cpu className="h-3.5 w-3.5" />
            Project Team &amp; Overview
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <Link
                key={cap.title}
                to={cap.to}
                className="glass-card group rounded-2xl border border-slate-800/90 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/40"
              >
                <div className={`inline-flex rounded-xl p-2.5 ${cap.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-white group-hover:text-cyan-300 transition">
                  {cap.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{cap.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-400 group-hover:translate-x-1 transition">
                  Open Module <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
