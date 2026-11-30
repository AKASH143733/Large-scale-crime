import { useEffect, useState } from "react";
import { AlertCircle, Cpu, Database, Gauge, HardDrive, Zap } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import SampleNoticeBanner from "../components/SampleNoticeBanner";
import StatCard from "../components/StatCard";
import { crimeApi } from "../services/api";

export default function BenchmarksPage() {
  const [data, setData] = useState(null);
  const [selectedSize, setSelectedSize] = useState(100);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    crimeApi
      .getBenchmarks()
      .then((res) => {
        if (!active) return;
        setData(res);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load benchmark scenarios.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const scaling = data?.scaling_comparison || [];
  const activePoint =
    scaling.find((s) => s.dataset_size_gb === selectedSize) ||
    scaling[3] || {
      label: "100 GB",
      mapreduce_latency_sec: 1120,
      hive_latency_sec: 385,
      spark_latency_sec: 84,
      spark_throughput_mbps: 1219,
      mapreduce_throughput_mbps: 91,
    };

  return (
    <div className="space-y-6">
      <SampleNoticeBanner
        variant="warning"
        title="Illustrative Benchmark Scenarios (Sample Figures)"
        message={
          data?.disclaimer ||
          "Values below are illustrative architectural comparisons showing how Spark, Hive, and MapReduce scale across dataset sizes—not live experimental cluster measurements."
        }
      />

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Dataset Size Selector */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="font-display text-base font-semibold text-white">
            Dataset Size Scaling Selector
          </h2>
          <p className="text-xs text-slate-400">
            Select an illustrative dataset volume to inspect comparative engine latency &amp; throughput
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[1, 10, 50, 100, 500].map((size) => (
            <button
              key={size}
              onClick={() => setSelectedSize(size)}
              className={`rounded-xl px-3.5 py-2 font-mono text-xs font-semibold transition ${
                selectedSize === size
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                  : "border border-slate-700 bg-slate-900/70 text-slate-300 hover:border-cyan-500/50"
              }`}
            >
              {size} GB
            </button>
          ))}
        </div>
      </div>

      {/* KPI Snapshot */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Selected Dataset Size"
          value={activePoint.label}
          subtitle="Illustrative Parquet/ORC corpus"
          badge="HDFS 128MB"
          icon={Database}
          accent="blue"
          loading={loading}
        />
        <StatCard
          title="Spark SQL Latency (Illust.)"
          value={`${activePoint.spark_latency_sec}s`}
          subtitle={`vs ${activePoint.mapreduce_latency_sec}s MapReduce`}
          badge="In-Memory"
          icon={Zap}
          accent="cyan"
          loading={loading}
        />
        <StatCard
          title="Processing Throughput"
          value={`${activePoint.spark_throughput_mbps} MB/s`}
          subtitle={`MapReduce: ${activePoint.mapreduce_throughput_mbps} MB/s`}
          badge="Illustrative"
          icon={Gauge}
          accent="emerald"
          loading={loading}
        />
        <StatCard
          title="Cluster Capacity Profile"
          value={`${data?.cluster_profile?.total_datanodes ?? 6} Nodes`}
          subtitle={`${data?.cluster_profile?.yarn_vcores_total ?? 48} YARN vCores (Simulated)`}
          badge="YARN"
          icon={Cpu}
          accent="amber"
          loading={loading}
        />
      </div>

      {/* Scaling Comparison Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-display text-base font-semibold text-white">
            Batch Query Latency vs. Dataset Size (Illustrative)
          </h3>
          <p className="mb-4 text-xs text-slate-400">
            Lower latency (seconds) across MapReduce, Apache Hive, and Apache Spark SQL
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={scaling}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="label" stroke="#94A3B8" tick={{ fontSize: 12 }} />
                <YAxis stroke="#94A3B8" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F172A",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey="mapreduce_latency_sec"
                  name="MapReduce (s)"
                  stroke="#F59E0B"
                  strokeWidth={2.3}
                />
                <Line
                  type="monotone"
                  dataKey="hive_latency_sec"
                  name="Apache Hive (s)"
                  stroke="#3B82F6"
                  strokeWidth={2.3}
                />
                <Line
                  type="monotone"
                  dataKey="spark_latency_sec"
                  name="Apache Spark (s)"
                  stroke="#10B981"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-display text-base font-semibold text-white">
            Throughput Scaling Comparison (MB/s · Illustrative)
          </h3>
          <p className="mb-4 text-xs text-slate-400">
            Spark in-memory DAG execution vs. disk-heavy MapReduce shuffles
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scaling}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="label" stroke="#94A3B8" tick={{ fontSize: 12 }} />
                <YAxis stroke="#94A3B8" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F172A",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="spark_throughput_mbps"
                  name="Spark (MB/s)"
                  fill="#06B6D4"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="mapreduce_throughput_mbps"
                  name="MapReduce (MB/s)"
                  fill="#64748B"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Query Execution Statistics Table */}
      <div className="glass-card overflow-hidden rounded-2xl">
        <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-4">
          <HardDrive className="h-4 w-4 text-cyan-400" />
          <h3 className="font-display text-base font-semibold text-white">
            Illustrative Query Execution Statistics
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-[11px] uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Workload</th>
                <th className="px-4 py-3">Execution Engine</th>
                <th className="px-4 py-3">Dataset Scale</th>
                <th className="px-4 py-3">Latency (Sample)</th>
                <th className="px-4 py-3">Throughput (Sample)</th>
                <th className="px-4 py-3">Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {(data?.query_stats || []).map((q) => (
                <tr key={q.workload} className="hover:bg-slate-800/35">
                  <td className="px-4 py-3 font-medium text-white">{q.workload}</td>
                  <td className="px-4 py-3 font-mono text-cyan-300">{q.engine}</td>
                  <td className="px-4 py-3 text-slate-300">{q.dataset}</td>
                  <td className="px-4 py-3 font-mono text-amber-300">{q.latency_sec}s</td>
                  <td className="px-4 py-3 font-mono text-emerald-300">{q.throughput}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-300">
                      {q.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
