import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  GitBranch,
  HardDrive,
  Play,
  Terminal,
  TrendingUp,
  Upload,
} from "lucide-react";
import SampleNoticeBanner from "../components/SampleNoticeBanner";
import { crimeApi } from "../services/api";

const STAGE_SNIPPETS = {
  ingestion: {
    icon: Database,
    code: `# Step 1: Sqoop JDBC import & Flume 911 log sink
sqoop import \\
  --connect jdbc:postgresql://dispatch-db:5432/crimes \\
  --table fir_records --target-dir /crime/raw/fir \\
  --num-mappers 8 --as-parquetfile

# Flume Agent Sink -> HDFS Partitioned Path
agent.sinks.hdfs_sink.hdfs.path = hdfs://namenode:9000/crime/stream/%Y-%m-%d`,
  },
  storage: {
    icon: HardDrive,
    code: `# Step 2: HDFS Block Allocation & Replication (128 MB blocks, RF=3)
hdfs dfsadmin -report
hdfs fsck /crime/raw/ -files -blocks -locations

# Typical Block Config (hdfs-site.xml)
# dfs.blocksize = 134217728 (128 MB)
# dfs.replication = 3`,
  },
  etl_query: {
    icon: GitBranch,
    code: `-- Step 3: Apache Pig Cleansing & Apache Hive Spatial Aggregation
CREATE EXTERNAL TABLE IF NOT EXISTS crime_incidents (
  incident_id STRING, category STRING, grid_cell STRING,
  severity DOUBLE, incident_hour INT
) PARTITIONED BY (year_month STRING)
STORED AS ORC LOCATION '/crime/warehouse/incidents';

SELECT grid_cell, category, COUNT(*) AS incidents
FROM crime_incidents GROUP BY grid_cell, category;`,
  },
  forecasting: {
    icon: TrendingUp,
    code: `# Step 4: Apache Spark MLlib Spatiotemporal Forecasting
from pyspark.ml.feature import VectorAssembler
from pyspark.ml.regression import RandomForestRegressor

assembler = VectorAssembler(
  inputCols=["grid_idx", "hour_sin", "hour_cos", "is_holiday", "weather_idx"],
  outputCol="features"
)
rf = RandomForestRegressor(featuresCol="features", labelCol="demand_count", numTrees=100)`,
  },
};

export default function PipelinePage({ refreshKey, onOpenUpload }) {
  const [statusData, setStatusData] = useState(null);
  const [selectedStep, setSelectedStep] = useState(1);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState([
    "[INFO] Pipeline initialized with sample demonstration records.",
  ]);

  const loadStatus = () => {
    crimeApi
      .getProcessingStatus()
      .then((res) => setStatusData(res))
      .catch(() => {});
  };

  useEffect(() => {
    loadStatus();
  }, [refreshKey]);

  const handleSimulatePipeline = async () => {
    setRunning(true);
    setLogs(["[RUN] Starting simulated 4-stage Hadoop crime data pipeline..."]);
    try {
      for (let step = 1; step <= 4; step++) {
        setSelectedStep(step);
        const res = await crimeApi.runPipeline(step);
        setStatusData((prev) => ({ ...prev, ...res }));
        const stageInfo = res.processing.stages[step - 1];
        setLogs((prev) => [
          ...prev,
          `[STEP ${step}] ${stageInfo.title} (${stageInfo.technologies.join(", ")}) -> ${stageInfo.sample_metric}`,
        ]);
        await new Promise((r) => setTimeout(r, 450));
      }
      setLogs((prev) => [
        ...prev,
        "[DONE] Simulated workflow complete. Forecasts and grid metrics refreshed.",
      ]);
    } finally {
      setRunning(false);
    }
  };

  const stages = statusData?.processing?.stages || [];
  const activeStage = stages.find((s) => s.step === selectedStep) || stages[0];

  return (
    <div className="space-y-6">
      <SampleNoticeBanner
        title="Simulated 4-Stage Hadoop Workflow"
        message="Click any workflow stage card to inspect its pipeline logic, or trigger a simulated batch run across Ingestion, Storage, ETL, and Forecasting."
      />

      {/* Action Header */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Crime Data Processing Pipeline
          </h2>
          <p className="text-xs text-slate-400">
            Status:{" "}
            <span className="font-semibold text-emerald-400">
              {statusData?.processing?.overall_status || "Completed (Sample Run)"}
            </span>{" "}
            · {statusData?.processing?.records_processed ?? 720} records in active dataset
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onOpenUpload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-500/50 hover:text-white"
          >
            <Upload className="h-3.5 w-3.5 text-cyan-400" />
            Upload CSV for Step 1
          </button>
          <button
            onClick={handleSimulatePipeline}
            disabled={running}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:brightness-110 disabled:opacity-60"
          >
            <Play className="h-3.5 w-3.5" />
            {running ? "Executing Pipeline..." : "Simulate 4-Stage Pipeline"}
          </button>
        </div>
      </div>

      {/* 4 Interactive Stage Cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stages.map((stage, idx) => {
          const isSelected = selectedStep === stage.step;
          const Icon = STAGE_SNIPPETS[stage.id]?.icon || Database;
          return (
            <div key={stage.id} className="relative flex">
              <button
                type="button"
                onClick={() => setSelectedStep(stage.step)}
                className={`glass-card flex w-full flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                  isSelected
                    ? "border-cyan-400 bg-blue-600/15 shadow-lg shadow-cyan-500/15"
                    : "border-slate-800 hover:border-blue-500/45 hover:-translate-y-0.5"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-blue-500/15 px-2.5 py-1 font-mono text-xs font-bold text-cyan-300">
                      STEP {stage.step}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        stage.state === "completed"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : stage.state === "running"
                          ? "bg-amber-500/20 text-amber-300 animate-pulse"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {stage.state}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-2.5">
                    <div className="rounded-xl bg-slate-800/90 p-2 text-blue-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-base font-bold uppercase tracking-wide text-white">
                      {stage.title}
                    </h3>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-300">
                    {stage.summary}
                  </p>
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-800 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {stage.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-slate-700 bg-slate-900/80 px-2 py-0.5 font-mono text-[10px] text-cyan-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <p className="font-mono text-[11px] text-slate-400">{stage.sample_metric}</p>
                </div>
              </button>

              {idx < stages.length - 1 && (
                <div className="hidden xl:flex items-center justify-center pl-2 -mr-2 text-cyan-500/60">
                  <ArrowRight className="h-4 w-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Stage Blueprint + Execution Console */}
      {activeStage && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="glass-card rounded-2xl p-5 lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-cyan-400" />
                <h3 className="font-display text-sm font-semibold text-white">
                  Step {activeStage.step}: {activeStage.title} — Reference Job Definition
                </h3>
              </div>
              <span className="font-mono text-[11px] text-slate-400">Illustrative Script</span>
            </div>
            <p className="text-xs text-slate-300">{activeStage.detail}</p>
            <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#070B14] p-4 font-mono text-xs leading-relaxed text-cyan-200">
              {STAGE_SNIPPETS[activeStage.id]?.code}
            </pre>
          </div>

          <div className="glass-card rounded-2xl p-5 lg:col-span-5 flex flex-col">
            <h3 className="font-display text-sm font-semibold text-white">
              Simulated Execution Log
            </h3>
            <p className="mb-3 text-xs text-slate-400">
              Live output from simulated backend workflow transitions
            </p>
            <div className="flex-1 rounded-xl border border-slate-800 bg-[#070B14] p-4 font-mono text-xs space-y-2 max-h-64 overflow-y-auto">
              {logs.map((line, i) => (
                <div key={i} className="text-emerald-300/90 leading-relaxed">
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
