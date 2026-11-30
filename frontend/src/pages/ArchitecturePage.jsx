import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Cpu,
  Database,
  FileText,
  Flame,
  HardDrive,
  Layers,
  Network,
  Radio,
  Server,
  Shield,
  Sparkles,
  TrendingUp,
} from "lucide-react";

const ARCH_LAYERS = [
  {
    id: "sources",
    title: "1. Data Sources",
    badge: "Multi-Modal Feeds",
    accent: "border-slate-600/70 bg-slate-900/75 text-slate-200",
    nodes: [
      {
        id: "fir",
        label: "FIR Records",
        sub: "Structured RDBMS",
        icon: FileText,
        role: "First Information Reports stored in relational police databases containing offense codes, timestamps, and station IDs.",
        protocol: "JDBC / Batch Table Snapshot",
      },
      {
        id: "calls911",
        label: "911 Emergency Calls",
        sub: "Streaming Dispatch",
        icon: Radio,
        role: "Continuous dispatch call logs carrying caller coordinates, priority codes, and response timestamps.",
        protocol: "Syslog / Event Stream",
      },
      {
        id: "cctv",
        label: "CCTV Data",
        sub: "Edge Metadata",
        icon: Shield,
        role: "Camera anomaly triggers and timestamped junction alerts aggregated at urban intersections.",
        protocol: "JSON Event Stream",
      },
      {
        id: "gps",
        label: "GPS Patrol Data",
        sub: "Telemetry Logs",
        icon: Network,
        role: "Patrol vehicle breadcrumb coordinates used to measure coverage gaps against crime hotspots.",
        protocol: "MQTT / Streaming Telemetry",
      },
      {
        id: "historical",
        label: "Historical Crime Records",
        sub: "Multi-Year Archive",
        icon: Database,
        role: "Archived multi-year crime logs providing seasonal, holiday, and multi-year baseline patterns.",
        protocol: "CSV / Parquet Archive",
      },
    ],
  },
  {
    id: "ingestion",
    title: "2. Ingestion Layer",
    badge: "Batch + Streaming",
    accent: "border-cyan-500/40 bg-cyan-500/10 text-cyan-200",
    nodes: [
      {
        id: "sqoop",
        label: "Apache Sqoop",
        sub: "Structured Bulk Import",
        icon: Database,
        role: "Transfers bulk relational FIR and historical tables efficiently from RDBMS into HDFS and Hive.",
        protocol: "Parallel Map-Only JDBC Import",
      },
      {
        id: "flume",
        label: "Apache Flume",
        sub: "High-Throughput Log Stream",
        icon: Radio,
        role: "Collects and aggregates real-time 911 dispatch, CCTV metadata, and GPS patrol streams into HDFS sinks.",
        protocol: "Source -> Memory Channel -> HDFS Sink",
      },
    ],
  },
  {
    id: "storage",
    title: "3. Distributed Storage (HDFS)",
    badge: "128 MB Blocks · 3x Replication",
    accent: "border-blue-500/40 bg-blue-500/10 text-blue-200",
    nodes: [
      {
        id: "hdfs",
        label: "HDFS",
        sub: "Hadoop Distributed File System",
        icon: HardDrive,
        role: "Fault-tolerant distributed file system storing massive crime datasets partitioned into 128 MB blocks.",
        protocol: "Write-Once / Read-Many Distributed FS",
      },
      {
        id: "namenode",
        label: "NameNode",
        sub: "Metadata & Block Map",
        icon: Server,
        role: "Master daemon managing the filesystem namespace, directory tree, and block-to-DataNode mappings.",
        protocol: "RPC Heartbeat & Block Reports",
      },
      {
        id: "datanodes",
        label: "DataNodes",
        sub: "Replicated Storage Workers",
        icon: Layers,
        role: "Worker storage nodes serving read/write requests and maintaining 3x rack-aware block replicas.",
        protocol: "Data Pipeline Replication",
      },
    ],
  },
  {
    id: "resource",
    title: "4. Resource Management (YARN)",
    badge: "Cluster Scheduling",
    accent: "border-indigo-500/40 bg-indigo-500/10 text-indigo-200",
    nodes: [
      {
        id: "resourcemanager",
        label: "YARN ResourceManager",
        sub: "Global Cluster Arbiter",
        icon: Cpu,
        role: "Schedules CPU vCores and memory containers across MapReduce, Hive, Pig, and Spark jobs.",
        protocol: "Fair / Capacity Scheduler",
      },
      {
        id: "nodemanagers",
        label: "NodeManagers",
        sub: "Per-Host Container Agents",
        icon: Server,
        role: "Launches and monitors execution containers on each worker host while reporting health to ResourceManager.",
        protocol: "Container Lifecycle Heartbeat",
      },
    ],
  },
  {
    id: "processing",
    title: "5. Processing & Query Engine",
    badge: "ETL + SQL Analytics",
    accent: "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
    nodes: [
      {
        id: "mapreduce",
        label: "MapReduce",
        sub: "Distributed Batch Compute",
        icon: Cpu,
        role: "Executes fault-tolerant map/shuffle/reduce batch aggregations over terabyte-scale crime archives.",
        protocol: "Key-Value Distributed Batch",
      },
      {
        id: "pig",
        label: "Apache Pig",
        sub: "Pig Latin ETL Flows",
        icon: Layers,
        role: "Cleanses raw incident CSVs, normalizes dates, and maps coordinates into 500m spatial grid IDs.",
        protocol: "Dataflow Scripting -> MapReduce/Tez",
      },
      {
        id: "hive",
        label: "Apache Hive",
        sub: "HiveQL Data Warehouse",
        icon: Database,
        role: "Provides SQL-like analytical querying over partitioned crime tables stored in HDFS.",
        protocol: "HiveQL + Metastore Schema",
      },
    ],
  },
  {
    id: "database",
    title: "6. NoSQL Operational Store",
    badge: "Low-Latency Random Access",
    accent: "border-amber-500/40 bg-amber-500/10 text-amber-200",
    nodes: [
      {
        id: "hbase",
        label: "Apache HBase",
        sub: "Columnar NoSQL on HDFS",
        icon: Database,
        role: "Serves millisecond lookups of active hotspot cells, incident profiles, and patrol lookup keys.",
        protocol: "RegionServer Column-Family API",
      },
    ],
  },
  {
    id: "ml",
    title: "7. In-Memory Analytics & ML",
    badge: "Distributed Training",
    accent: "border-purple-500/40 bg-purple-500/10 text-purple-200",
    nodes: [
      {
        id: "spark",
        label: "Apache Spark",
        sub: "In-Memory DAG Engine",
        icon: Sparkles,
        role: "Accelerates iterative spatial joins and temporal aggregations in memory across YARN containers.",
        protocol: "RDD / DataFrame Catalyst Engine",
      },
      {
        id: "mllib",
        label: "Spark MLlib",
        sub: "Predictive Modeling",
        icon: TrendingUp,
        role: "Trains distributed Random Forest and regression pipelines on engineered spatiotemporal features.",
        protocol: "ML Pipeline API (VectorAssembler)",
      },
    ],
  },
  {
    id: "output",
    title: "8. Law Enforcement Intelligence Outputs",
    badge: "Decision Support",
    accent: "border-cyan-400/50 bg-gradient-to-r from-blue-600/20 to-cyan-500/20 text-white",
    nodes: [
      {
        id: "pattern",
        label: "Crime Pattern Analysis",
        sub: "Category & Temporal Trends",
        icon: Layers,
        role: "Surfaces seasonal surges, weekend shifts, and offense correlations across districts.",
        protocol: "REST API -> Recharts Dashboard",
      },
      {
        id: "hotspot_out",
        label: "Hotspot Detection",
        sub: "500m Grid Intensity",
        icon: Flame,
        role: "Highlights high-risk 500-meter precinct cells with severity scoring.",
        protocol: "Spatial Aggregation -> Map Grid",
      },
      {
        id: "forecast_out",
        label: "Crime Demand Forecasting",
        sub: "Future Risk Horizon",
        icon: TrendingUp,
        role: "Projects short-term demand curves under weather, holiday, and weekday signals.",
        protocol: "MLlib Inference -> Forecast API",
      },
      {
        id: "patrol_out",
        label: "Patrol Resource Optimization",
        sub: "Unit Allocation",
        icon: Shield,
        role: "Recommends patrol unit distribution aligned with predicted high-risk time windows.",
        protocol: "Decision Support Alerts",
      },
    ],
  },
];

export default function ArchitecturePage() {
  const [selectedNode, setSelectedNode] = useState(ARCH_LAYERS[2].nodes[0]);
  const [animateFlow, setAnimateFlow] = useState(true);

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Apache Hadoop Ecosystem Architecture
          </h2>
          <p className="text-xs text-slate-400">
            Click any architectural node below to inspect its protocol, storage role, and data-flow position.
          </p>
        </div>
        <button
          onClick={() => setAnimateFlow((v) => !v)}
          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
            animateFlow
              ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-200"
              : "border-slate-700 bg-slate-800/80 text-slate-300"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              animateFlow ? "bg-cyan-400 animate-ping" : "bg-slate-500"
            }`}
          />
          {animateFlow ? "Data-Flow Animation: Active" : "Data-Flow Animation: Paused"}
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Connected Layered Diagram */}
        <div className="xl:col-span-8 space-y-2">
          {ARCH_LAYERS.map((layer, index) => (
            <div key={layer.id}>
              <div className="glass-card rounded-2xl border border-slate-800/90 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-200">
                    {layer.title}
                  </span>
                  <span className="rounded-full border border-slate-700/80 bg-slate-900/70 px-2.5 py-0.5 font-mono text-[11px] text-cyan-300">
                    {layer.badge}
                  </span>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                  {layer.nodes.map((node) => {
                    const Icon = node.icon;
                    const isSelected = selectedNode?.id === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedNode(node)}
                        className={`group flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                          isSelected
                            ? "border-cyan-400 bg-blue-600/20 shadow-lg shadow-cyan-500/15 ring-1 ring-cyan-400/50"
                            : `${layer.accent} hover:border-blue-400/60 hover:-translate-y-0.5`
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <Icon className="h-4 w-4 text-cyan-300" />
                          <ArrowRight className="h-3 w-3 opacity-0 transition group-hover:opacity-100 text-cyan-300" />
                        </div>
                        <span className="mt-2 font-display text-xs font-bold text-white">
                          {node.label}
                        </span>
                        <span className="mt-0.5 text-[11px] text-slate-400 leading-tight">
                          {node.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Animated SVG Flow Connector */}
              {index < ARCH_LAYERS.length - 1 && (
                <div className="flex items-center justify-center py-1">
                  <div className="flex items-center gap-3">
                    <svg width="160" height="26" viewBox="0 0 160 26" className="overflow-visible">
                      <line
                        x1="20"
                        y1="0"
                        x2="20"
                        y2="24"
                        stroke="#3B82F6"
                        strokeWidth="2"
                        className={animateFlow ? "animate-flow-dash" : ""}
                      />
                      <line
                        x1="80"
                        y1="0"
                        x2="80"
                        y2="24"
                        stroke="#06B6D4"
                        strokeWidth="2.5"
                        className={animateFlow ? "animate-flow-dash" : ""}
                      />
                      <line
                        x1="140"
                        y1="0"
                        x2="140"
                        y2="24"
                        stroke="#10B981"
                        strokeWidth="2"
                        className={animateFlow ? "animate-flow-dash" : ""}
                      />
                    </svg>
                    <ArrowDown className="h-3.5 w-3.5 text-cyan-400" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Sticky Node Inspector Panel */}
        <div className="xl:col-span-4">
          <div className="glass-card-glow sticky top-24 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Component Inspector
              </span>
              <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 font-mono text-[11px] text-blue-300">
                Hadoop Topology
              </span>
            </div>

            {selectedNode && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-500/15 p-3 text-cyan-300">
                    <selectedNode.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">
                      {selectedNode.label}
                    </h3>
                    <p className="text-xs text-slate-400">{selectedNode.sub}</p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Architectural Responsibility
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                    {selectedNode.role}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Interface / Execution Pattern
                  </p>
                  <p className="mt-1.5 font-mono text-xs text-cyan-300">
                    {selectedNode.protocol}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                  <p className="font-semibold">Modular Integration Ready</p>
                  <p className="mt-1 text-emerald-100/80">
                    The FastAPI service layer isolates API contracts behind{" "}
                    <code className="font-mono text-emerald-300">HadoopClusterAdapter</code> so live
                    HDFS/Hive/Spark endpoints can replace simulated outputs without frontend changes.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
