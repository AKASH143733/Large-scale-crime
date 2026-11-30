"""
Modular Hadoop Ecosystem Adapter.

Provides a clean interface layer separating the FastAPI endpoints from the
underlying Big Data execution engine. Currently returns simulated cluster
metrics and pipeline telemetry; replace methods with WebHDFS / PySpark /
HiveServer2 / Livy calls when connecting to a live Hadoop cluster.
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any


PIPELINE_STAGES_TEMPLATE = [
    {
        "step": 1,
        "id": "ingestion",
        "title": "Ingestion",
        "technologies": ["Apache Sqoop", "Apache Flume"],
        "summary": "Apache Sqoop and Flume import historical records and real-time 911 dispatch logs.",
        "detail": "Sqoop bulk-imports relational FIR tables via JDBC; Flume streams event logs into landing buffers.",
        "sample_metric": "14,200 events/min (Simulated)",
    },
    {
        "step": 2,
        "id": "storage",
        "title": "Storage",
        "technologies": ["HDFS", "NameNode", "DataNodes"],
        "summary": "HDFS stores and replicates data across distributed DataNodes using 128 MB blocks.",
        "detail": "Replication factor 3x across rack-aware DataNodes with Parquet/ORC columnar compression.",
        "sample_metric": "128 MB block size · 3x RF (Simulated)",
    },
    {
        "step": 3,
        "id": "etl_query",
        "title": "ETL and Query",
        "technologies": ["Apache Pig", "Apache Hive", "MapReduce"],
        "summary": "Apache Pig and Hive structure and query crime datasets.",
        "detail": "Pig Latin scripts normalize timestamps & 500m grid IDs; Hive tables partition incidents by year/month.",
        "sample_metric": "Partitioned Hive Warehouse (Simulated)",
    },
    {
        "step": 4,
        "id": "forecasting",
        "title": "Forecasting",
        "technologies": ["Apache Spark", "Spark MLlib"],
        "summary": "Apache Spark MLlib predicts crime demand using historical and temporal data.",
        "detail": "Spatiotemporal feature vectors (grid cell, hour, weekday, holiday, weather) drive demand projections.",
        "sample_metric": "Spark MLlib Pipeline (Simulated)",
    },
]


class HadoopClusterAdapter:
    """Adapter for Hadoop cluster status and 4-stage pipeline state."""

    def __init__(self) -> None:
        self._active_stage_index = 4  # 4 means all stages completed in initial sample run
        self._status = "Completed (Sample Run)"
        self._last_run_at = datetime.now(timezone.utc).isoformat()
        self._records_processed = 720
        self._run_count = 1

    def get_cluster_status(self) -> dict[str, Any]:
        """Return simulated Hadoop / YARN / Spark cluster status."""
        return {
            "is_simulated": True,
            "mode_label": "Simulated Cluster Telemetry (Illustrative)",
            "hdfs_status": "Healthy (Simulated)",
            "yarn_status": "Active (Simulated)",
            "namenode": "namenode-01:9870 (Standby Ready)",
            "active_datanodes": 6,
            "total_datanodes": 6,
            "block_size_mb": 128,
            "replication_factor": 3,
            "hdfs_used_tb": 1.84,
            "hdfs_capacity_tb": 12.0,
            "yarn_vcores_used": 28,
            "yarn_vcores_total": 48,
            "spark_executors": 12,
        }

    def get_processing_status(self) -> dict[str, Any]:
        """Return current 4-stage data processing workflow status."""
        stages = []
        for idx, stage in enumerate(PIPELINE_STAGES_TEMPLATE, start=1):
            if idx < self._active_stage_index or self._status.startswith("Completed"):
                state = "completed"
            elif idx == self._active_stage_index:
                state = "running"
            else:
                state = "queued"
            stages.append({**stage, "state": state})

        return {
            "is_simulated": True,
            "overall_status": self._status,
            "active_stage": self._active_stage_index,
            "records_processed": self._records_processed,
            "last_run_at": self._last_run_at,
            "run_count": self._run_count,
            "stages": stages,
        }

    def run_pipeline(self, record_count: int, target_stage: int | None = None) -> dict[str, Any]:
        """Advance or execute a simulated pipeline run."""
        self._run_count += 1
        self._records_processed = record_count
        self._last_run_at = datetime.now(timezone.utc).isoformat()
        if target_stage is not None and 1 <= target_stage <= 4:
            self._active_stage_index = target_stage
            self._status = (
                "Completed (Sample Run)"
                if target_stage == 4
                else f"Running Stage {target_stage}: {PIPELINE_STAGES_TEMPLATE[target_stage - 1]['title']}"
            )
        else:
            self._active_stage_index = 4
            self._status = "Completed (Sample Run)"
        return self.get_processing_status()
