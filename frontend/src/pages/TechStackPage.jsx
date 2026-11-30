import { useState } from "react";
import { Cpu, Database, HardDrive, Layers, Radio, Sparkles, Terminal } from "lucide-react";

const TECHNOLOGIES = [
  {
    name: "Apache Hadoop",
    layer: "Core Ecosystem",
    icon: Layers,
    color: "text-blue-400 bg-blue-500/15",
    role: "Provides the foundational distributed computing framework enabling fault-tolerant storage and parallel analytics over multi-million-row law enforcement datasets.",
    usage: "Backbone platform coordinating HDFS storage, YARN scheduling, and MapReduce/Spark workloads.",
    snippet: "hadoop version && hdfs dfs -ls /crime/warehouse",
  },
  {
    name: "HDFS",
    layer: "Storage & Resource",
    icon: HardDrive,
    color: "text-cyan-400 bg-cyan-500/15",
    role: "Hadoop Distributed File System partitions large crime logs, FIR dumps, and 911 archives into 128 MB blocks replicated 3x across DataNodes.",
    usage: "Stores raw CSV/JSON feeds and columnar Parquet/ORC analytical tables reliably.",
    snippet: "hdfs dfs -mkdir -p /crime/raw && hdfs dfs -put fir_2026.csv /crime/raw/",
  },
  {
    name: "YARN",
    layer: "Storage & Resource",
    icon: Cpu,
    color: "text-indigo-400 bg-indigo-500/15",
    role: "Yet Another Resource Negotiator decouples resource management from processing, allocating CPU and memory containers across concurrent ETL and ML jobs.",
    usage: "Schedules Hive queries, Pig ETL flows, and Spark MLlib executors fairly.",
    snippet: "yarn application -list -appStates RUNNING",
  },
  {
    name: "MapReduce",
    layer: "Processing & Query",
    icon: Cpu,
    color: "text-amber-400 bg-amber-500/15",
    role: "Executes distributed map-shuffle-reduce batch jobs for massive crime record deduplication, category counting, and historical indexing.",
    usage: "Batch processing baseline for large multi-year crime dataset aggregation.",
    snippet: "hadoop jar crime-agg.jar CrimeCategoryDriver /crime/raw /crime/out",
  },
  {
    name: "Apache Spark",
    layer: "ML & NoSQL",
    icon: Sparkles,
    color: "text-emerald-400 bg-emerald-500/15",
    role: "In-memory distributed engine powering fast spatial grid joins, sliding-window aggregations, and Spark MLlib crime demand forecasting pipelines.",
    usage: "Computes 500m spatial cell aggregations and runs Random Forest forecasting.",
    snippet: "spark-submit --master yarn --deploy-mode cluster forecast_mllib.py",
  },
  {
    name: "Apache Hive",
    layer: "Processing & Query",
    icon: Database,
    color: "text-blue-400 bg-blue-500/15",
    role: "Data warehouse layer providing SQL (HiveQL) access over partitioned crime datasets stored in HDFS without writing low-level MapReduce code.",
    usage: "Powers year/month partitioned queries for category trends and precinct summaries.",
    snippet: "SELECT zone, COUNT(*) FROM crime_incidents GROUP BY zone ORDER BY 2 DESC;",
  },
  {
    name: "Apache Pig",
    layer: "Processing & Query",
    icon: Layers,
    color: "text-pink-400 bg-pink-500/15",
    role: "High-level Pig Latin dataflow engine used in Step 3 ETL to filter malformed records, normalize timestamps, and map GPS coordinates to 500m grid IDs.",
    usage: "Automated cleansing and schema normalization before Hive/Spark consumption.",
    snippet: "cleaned = FILTER raw BY category IS NOT NULL AND severity >= 0.1;",
  },
  {
    name: "Apache Sqoop",
    layer: "Ingestion",
    icon: Database,
    color: "text-cyan-400 bg-cyan-500/15",
    role: "Bulk data transfer bridge importing structured FIR records and historical case tables from relational databases (PostgreSQL/MySQL) into HDFS and Hive.",
    usage: "Scheduled nightly incremental imports of structured police station tables.",
    snippet: "sqoop import --connect jdbc:mysql://db/police --table fir_logs --target-dir /crime/fir",
  },
  {
    name: "Apache Flume",
    layer: "Ingestion",
    icon: Radio,
    color: "text-amber-400 bg-amber-500/15",
    role: "Distributed event collection service streaming real-time 911 dispatch logs, CCTV anomaly triggers, and GPS patrol telemetry into HDFS sinks.",
    usage: "Continuous ingestion of high-velocity emergency dispatch event streams.",
    snippet: "flume-ng agent --conf conf --conf-file flume-911-hdfs.conf --name a1",
  },
  {
    name: "Apache HBase",
    layer: "ML & NoSQL",
    icon: Database,
    color: "text-emerald-400 bg-emerald-500/15",
    role: "Column-family NoSQL database running atop HDFS for sub-second random reads and writes of active hotspot cell profiles and incident lookup keys.",
    usage: "Low-latency operational serving store for active precinct risk scores.",
    snippet: "get 'crime_hotspots', 'GRID-B2', {COLUMN => 'risk:intensity'}",
  },
];

const FILTERS = ["All", "Core Ecosystem", "Ingestion", "Storage & Resource", "Processing & Query", "ML & NoSQL"];

export default function TechStackPage() {
  const [filter, setFilter] = useState("All");

  const visible =
    filter === "All"
      ? TECHNOLOGIES
      : TECHNOLOGIES.filter((t) => t.layer === filter);

  return (
    <div className="space-y-6">
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Big Data Technology Stack
          </h2>
          <p className="text-xs text-slate-400">
            Role of each Apache Hadoop ecosystem component in crime ingestion, storage, ETL, and forecasting
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                filter === f
                  ? "bg-blue-600 text-white"
                  : "border border-slate-700 bg-slate-900/70 text-slate-300 hover:border-cyan-500/40"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {visible.map((tech) => {
          const Icon = tech.icon;
          return (
            <div
              key={tech.name}
              className="glass-card flex flex-col justify-between rounded-2xl p-5 transition hover:border-blue-500/40"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`rounded-xl p-2.5 ${tech.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-white">
                        {tech.name}
                      </h3>
                      <span className="text-[11px] font-medium text-cyan-400">
                        {tech.layer}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-300">{tech.role}</p>
                <p className="mt-2 text-xs text-slate-400">
                  <span className="font-semibold text-slate-200">Project Role: </span>
                  {tech.usage}
                </p>
              </div>

              <div className="mt-4 rounded-xl border border-slate-800 bg-[#070B14] px-3.5 py-2.5">
                <div className="mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                  <Terminal className="h-3 w-3" />
                  <span>Reference Command</span>
                </div>
                <code className="block overflow-x-auto whitespace-nowrap font-mono text-[11px] text-cyan-300">
                  {tech.snippet}
                </code>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
