"""
Crime Analytics & Demand Forecasting Service.

Manages the active crime dataset (seeded with deterministic sample records,
replaceable via CSV upload), computes aggregations, spatial 500m grid hotspots,
simulated ML demand forecasts, and illustrative performance benchmarks.
"""

from __future__ import annotations

from collections import Counter, defaultdict
import csv
import io
import math
from typing import Any

from app.data.sample_crime_data import CATEGORIES, ZONES, generate_sample_crime_records
from app.services.hadoop_adapter import HadoopClusterAdapter


class CrimeAnalyticsService:
    """Core service for crime record filtering, hotspot analytics, and forecasting."""

    def __init__(self) -> None:
        self._sample_records: list[dict[str, Any]] = generate_sample_crime_records(720)
        self._records: list[dict[str, Any]] = list(self._sample_records)
        self._dataset_source = "Sample Demonstration Dataset (Synthetic)"
        self._is_custom_upload = False
        self.hadoop = HadoopClusterAdapter()

    @property
    def dataset_meta(self) -> dict[str, Any]:
        return {
            "source_label": self._dataset_source,
            "is_custom_upload": self._is_custom_upload,
            "is_simulated": not self._is_custom_upload,
            "total_loaded_records": len(self._records),
        }

    def reset_to_sample(self) -> dict[str, Any]:
        self._records = list(self._sample_records)
        self._dataset_source = "Sample Demonstration Dataset (Synthetic)"
        self._is_custom_upload = False
        self.hadoop.run_pipeline(len(self._records), target_stage=4)
        return self.dataset_meta

    def filter_records(
        self,
        category: str | None = None,
        location: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
        search: str | None = None,
    ) -> list[dict[str, Any]]:
        filtered = self._records

        if category and category.lower() != "all":
            cat_lower = category.lower()
            filtered = [r for r in filtered if r["category"].lower() == cat_lower]

        if location and location.lower() != "all":
            loc_lower = location.lower()
            filtered = [r for r in filtered if r["zone"].lower() == loc_lower]

        if start_date:
            filtered = [r for r in filtered if r["date"] >= start_date]

        if end_date:
            filtered = [r for r in filtered if r["date"] <= end_date]

        if search and search.strip():
            q = search.strip().lower()
            filtered = [
                r
                for r in filtered
                if q in r["id"].lower()
                or q in r["category"].lower()
                or q in r["zone"].lower()
                or q in r["grid_cell"].lower()
                or q in r["description"].lower()
                or q in r["status"].lower()
            ]

        return filtered

    def get_stats(
        self,
        category: str | None = None,
        location: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
        search: str | None = None,
    ) -> dict[str, Any]:
        records = self.filter_records(category, location, start_date, end_date, search)
        total = len(records)
        cleared = sum(1 for r in records if r["status"] == "Cleared")
        high_severity = sum(1 for r in records if r["severity"] >= 0.7)

        grid_counts = Counter(r["grid_cell"] for r in records)
        active_hotspots = sum(1 for _, c in grid_counts.items() if c >= max(5, total * 0.05))

        hour_counts = Counter(r["hour"] for r in records)
        peak_hour = hour_counts.most_common(1)[0][0] if hour_counts else 20

        cat_counts = Counter(r["category"] for r in records)
        dominant_category = cat_counts.most_common(1)[0][0] if cat_counts else "Theft"

        # Simulated next-30-day projected volume scaled from current filtered sample
        avg_daily = (total / 180.0) if total > 0 else 0.0
        predicted_next_30d = int(round(avg_daily * 30 * 1.06))

        return {
            "dataset": self.dataset_meta,
            "kpis": {
                "total_crime_records": total,
                "cases_analyzed": total,
                "active_hotspots": active_hotspots,
                "predicted_crime_demand_30d": predicted_next_30d,
                "clearance_rate_pct": round((cleared / total) * 100, 1) if total else 0.0,
                "high_severity_cases": high_severity,
                "peak_hour": f"{peak_hour:02d}:00",
                "dominant_category": dominant_category,
            },
            "cluster": self.hadoop.get_cluster_status(),
            "processing": self.hadoop.get_processing_status(),
            "available_categories": CATEGORIES,
            "available_locations": [z["name"] for z in ZONES],
        }

    def get_category_distribution(
        self,
        category: str | None = None,
        location: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
        search: str | None = None,
    ) -> dict[str, Any]:
        records = self.filter_records(category, location, start_date, end_date, search)
        counts = Counter(r["category"] for r in records)
        total = len(records) or 1

        palette = {
            "Theft": "#3B82F6",
            "Robbery": "#F59E0B",
            "Assault": "#EF4444",
            "Burglary": "#06B6D4",
            "Fraud": "#8B5CF6",
            "Other": "#10B981",
        }

        distribution = []
        ordered = list(dict.fromkeys(CATEGORIES + list(counts.keys())))
        for cat in ordered:
            cnt = counts.get(cat, 0)
            if cnt == 0 and cat not in CATEGORIES:
                continue
            avg_sev = (
                sum(r["severity"] for r in records if r["category"] == cat) / cnt
                if cnt
                else 0.0
            )
            distribution.append(
                {
                    "category": cat,
                    "count": cnt,
                    "percentage": round((cnt / total) * 100, 1) if records else 0.0,
                    "avg_severity": round(avg_sev, 2),
                    "color": palette.get(cat, "#64748B"),
                }
            )

        return {"dataset": self.dataset_meta, "total": len(records), "categories": distribution}

    def get_trends(
        self,
        category: str | None = None,
        location: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
        search: str | None = None,
    ) -> dict[str, Any]:
        records = self.filter_records(category, location, start_date, end_date, search)

        monthly_map: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))
        hourly_map: dict[int, int] = defaultdict(int)
        location_map: dict[str, dict[str, Any]] = defaultdict(
            lambda: {"count": 0, "severity_sum": 0.0}
        )

        for r in records:
            month_key = r["date"][:7]
            monthly_map[month_key]["total"] += 1
            monthly_map[month_key][r["category"]] += 1
            hourly_map[r["hour"]] += 1
            location_map[r["zone"]]["count"] += 1
            location_map[r["zone"]]["severity_sum"] += r["severity"]

        monthly_trends = []
        for month in sorted(monthly_map.keys()):
            entry = {"month": month, "total": monthly_map[month]["total"]}
            for cat in CATEGORIES:
                entry[cat] = monthly_map[month].get(cat, 0)
            monthly_trends.append(entry)

        hourly_patterns = [
            {
                "hour": f"{h:02d}:00",
                "hour_num": h,
                "incidents": hourly_map.get(h, 0),
                "risk_band": "High" if hourly_map.get(h, 0) >= 35 else ("Moderate" if hourly_map.get(h, 0) >= 20 else "Low"),
            }
            for h in range(24)
        ]

        location_distribution = []
        for zone_name, stats in sorted(
            location_map.items(), key=lambda item: item[1]["count"], reverse=True
        ):
            cnt = stats["count"]
            location_distribution.append(
                {
                    "location": zone_name,
                    "count": cnt,
                    "avg_severity": round(stats["severity_sum"] / cnt, 2) if cnt else 0.0,
                }
            )

        return {
            "dataset": self.dataset_meta,
            "monthly_trends": monthly_trends,
            "hourly_patterns": hourly_patterns,
            "location_distribution": location_distribution,
        }

    def get_records_paginated(
        self,
        category: str | None = None,
        location: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
        search: str | None = None,
        page: int = 1,
        page_size: int = 12,
    ) -> dict[str, Any]:
        filtered = self.filter_records(category, location, start_date, end_date, search)
        total = len(filtered)
        total_pages = max(1, math.ceil(total / page_size))
        safe_page = min(max(1, page), total_pages)
        start_idx = (safe_page - 1) * page_size
        items = filtered[start_idx : start_idx + page_size]

        return {
            "dataset": self.dataset_meta,
            "page": safe_page,
            "page_size": page_size,
            "total": total,
            "total_pages": total_pages,
            "records": items,
        }

    def get_hotspots(
        self,
        category: str | None = None,
        location: str | None = None,
    ) -> dict[str, Any]:
        records = self.filter_records(category=category, location=location)

        cols = ["A", "B", "C", "D"]
        rows = ["1", "2", "3", "4"]
        cell_buckets: dict[str, list[dict[str, Any]]] = defaultdict(list)
        for r in records:
            cell_buckets[r["grid_cell"]].append(r)

        max_count = max((len(v) for v in cell_buckets.values()), default=1) or 1
        grid_cells = []

        for r_idx, row in enumerate(rows):
            for c_idx, col in enumerate(cols):
                cell_id = f"GRID-{col}{row}"
                items = cell_buckets.get(cell_id, [])
                cnt = len(items)
                intensity = round(cnt / max_count, 2) if cnt else 0.0
                avg_sev = round(sum(i["severity"] for i in items) / cnt, 2) if cnt else 0.0
                cat_counts = Counter(i["category"] for i in items)
                top_cat = cat_counts.most_common(1)[0][0] if cat_counts else "None"
                zone_counts = Counter(i["zone"] for i in items)
                primary_zone = zone_counts.most_common(1)[0][0] if zone_counts else "Unassigned"

                if intensity >= 0.72:
                    risk_level = "Critical"
                elif intensity >= 0.45:
                    risk_level = "High"
                elif intensity >= 0.22:
                    risk_level = "Moderate"
                else:
                    risk_level = "Low"

                grid_cells.append(
                    {
                        "grid_cell": cell_id,
                        "col": col,
                        "row": row,
                        "col_idx": c_idx,
                        "row_idx": r_idx,
                        "cell_size_meters": 500,
                        "incident_count": cnt,
                        "intensity": intensity,
                        "avg_severity": avg_sev,
                        "risk_level": risk_level,
                        "dominant_category": top_cat,
                        "primary_zone": primary_zone,
                        "recommended_units": max(1, round(intensity * 4)),
                        "is_simulated": True,
                    }
                )

        # Zone-level summary
        zone_stats = []
        for z in ZONES:
            z_items = [r for r in records if r["zone"] == z["name"]]
            cnt = len(z_items)
            avg_sev = round(sum(i["severity"] for i in z_items) / cnt, 2) if cnt else 0.0
            cat_counts = Counter(i["category"] for i in z_items)
            top_cat = cat_counts.most_common(1)[0][0] if cat_counts else "N/A"
            zone_stats.append(
                {
                    "zone_id": z["id"],
                    "zone": z["name"],
                    "grid_cells": z["grid_cells"],
                    "incidents": cnt,
                    "avg_severity": avg_sev,
                    "dominant_category": top_cat,
                    "assigned_patrol_units": z["patrol_units"],
                    "is_simulated": True,
                }
            )
        zone_stats.sort(key=lambda z: z["incidents"], reverse=True)

        # Sample points for scatter/heatmap pins (cap at 140 for clean SVG rendering)
        markers = [
            {
                "id": r["id"],
                "sim_x": r["sim_x"],
                "sim_y": r["sim_y"],
                "category": r["category"],
                "zone": r["zone"],
                "grid_cell": r["grid_cell"],
                "severity": r["severity"],
                "date": r["date"],
            }
            for r in records[:140]
        ]

        return {
            "dataset": self.dataset_meta,
            "map_disclaimer": "Simulated 2km x 2km Metro Precinct Grid (500m spatial cells). Locations are synthetic coordinates for Big Data demonstration, not real-world geographic crime reports.",
            "grid_cells": grid_cells,
            "zone_stats": zone_stats,
            "markers": markers,
        }

    def get_forecast(
        self,
        algorithm: str = "Spark MLlib",
        grid_cell: str = "ALL",
        weather: str = "Clear",
        is_holiday: bool = False,
        horizon_days: int = 14,
    ) -> dict[str, Any]:
        records = self._records
        if grid_cell and grid_cell != "ALL":
            records = [r for r in records if r["grid_cell"] == grid_cell]

        # Build last 14 historical days + next `horizon_days` simulated forecast days
        daily_counts = Counter(r["date"] for r in records)
        sorted_dates = sorted(daily_counts.keys())
        recent_dates = sorted_dates[-14:] if len(sorted_dates) >= 14 else sorted_dates

        algo_multiplier = {
            "Spark MLlib": 1.04,
            "Random Forest": 1.07,
            "ARIMA": 0.98,
        }.get(algorithm, 1.0)

        weather_multiplier = {
            "Clear": 1.0,
            "Overcast": 1.02,
            "Rain": 0.89,
            "Heatwave": 1.13,
        }.get(weather, 1.0)

        holiday_multiplier = 1.15 if is_holiday else 1.0

        avg_base = (
            sum(daily_counts[d] for d in recent_dates) / len(recent_dates)
            if recent_dates
            else 4.0
        )

        series = []
        for d in recent_dates:
            series.append(
                {
                    "date": d,
                    "historical": daily_counts[d],
                    "predicted": None,
                    "lower_bound": None,
                    "upper_bound": None,
                    "type": "Historical Sample",
                }
            )

        # Deterministic forecast curve from recent baseline
        algo_metrics = {
            "Spark MLlib": {"mae": 1.42, "rmse": 1.89, "r2_illustrative": 0.86, "runtime_sec": 3.8},
            "Random Forest": {"mae": 1.54, "rmse": 2.04, "r2_illustrative": 0.83, "runtime_sec": 5.1},
            "ARIMA": {"mae": 1.79, "rmse": 2.31, "r2_illustrative": 0.77, "runtime_sec": 2.4},
        }.get(algorithm, {"mae": 1.5, "rmse": 2.0, "r2_illustrative": 0.82, "runtime_sec": 4.0})

        from datetime import datetime, timedelta

        anchor_dt = (
            datetime.strptime(recent_dates[-1], "%Y-%m-%d")
            if recent_dates
            else datetime(2026, 11, 30)
        )

        for step in range(1, horizon_days + 1):
            f_dt = anchor_dt + timedelta(days=step)
            weekday_boost = 1.16 if f_dt.weekday() >= 4 else 0.95
            wave = 1.0 + 0.08 * math.sin(step * 0.65)
            pred = round(
                avg_base
                * algo_multiplier
                * weather_multiplier
                * holiday_multiplier
                * weekday_boost
                * wave,
                1,
            )
            spread = round(max(1.0, pred * 0.16), 1)
            series.append(
                {
                    "date": f_dt.strftime("%Y-%m-%d"),
                    "historical": None,
                    "predicted": pred,
                    "lower_bound": round(max(0.0, pred - spread), 1),
                    "upper_bound": round(pred + spread, 1),
                    "type": "Simulated Forecast",
                }
            )

        # High-risk time windows (4-hour blocks)
        blocks = [
            ("00:00 - 04:00", range(0, 4)),
            ("04:00 - 08:00", range(4, 8)),
            ("08:00 - 12:00", range(8, 12)),
            ("12:00 - 16:00", range(12, 16)),
            ("16:00 - 20:00", range(16, 20)),
            ("20:00 - 24:00", range(20, 24)),
        ]
        risk_windows = []
        for label, hrs in blocks:
            cnt = sum(1 for r in records if r["hour"] in hrs)
            projected = round(
                (cnt / 180.0) * 14 * weather_multiplier * holiday_multiplier * algo_multiplier,
                1,
            )
            risk_windows.append(
                {
                    "window": label,
                    "historical_count": cnt,
                    "projected_demand": projected,
                    "risk_tier": "Critical" if projected >= 8 else ("Elevated" if projected >= 5 else "Baseline"),
                }
            )

        # Top predicted hotspot grid cells
        cell_counts = Counter(r["grid_cell"] for r in self._records)
        predicted_hotspots = []
        for cell_id, cnt in cell_counts.most_common(6):
            proj = round((cnt / 180.0) * horizon_days * weather_multiplier * holiday_multiplier * algo_multiplier, 1)
            predicted_hotspots.append(
                {
                    "grid_cell": cell_id,
                    "historical_180d": cnt,
                    "projected_demand": proj,
                    "confidence_pct": round(82 + (cnt % 11), 1),
                    "signal_driver": f"{weather} + {'Holiday' if is_holiday else 'Weekday Pattern'}",
                }
            )

        return {
            "is_simulated": True,
            "simulation_notice": "Simulated spatiotemporal projections using sample rules & historical distributions. No live trained ML model is deployed in this demo environment.",
            "parameters": {
                "algorithm": algorithm,
                "grid_cell": grid_cell,
                "weather": weather,
                "is_holiday": is_holiday,
                "horizon_days": horizon_days,
            },
            "feature_engineering": [
                {"feature": "Spatial Grid Partitioning", "detail": "500m x 500m precinct cells (GRID-A1 to GRID-D4)"},
                {"feature": "Hour of Day", "detail": "Cyclical sin/cos encoding capturing 18:00–23:00 surge"},
                {"feature": "Weekday & Weekend", "detail": "Friday–Sunday evening shift multipliers"},
                {"feature": "Holiday Flag", "detail": f"Active multiplier: {holiday_multiplier:.2f}x"},
                {"feature": "Weather Signal", "detail": f"{weather} condition weight ({weather_multiplier:.2f}x)"},
            ],
            "illustrative_metrics": algo_metrics,
            "forecast_series": series,
            "high_risk_windows": risk_windows,
            "predicted_hotspots": predicted_hotspots,
        }

    def get_benchmarks(self) -> dict[str, Any]:
        return {
            "is_simulated": True,
            "disclaimer": "Illustrative benchmark values demonstrating typical scaling behavior across Hadoop MapReduce, Apache Hive, and Apache Spark SQL. These are sample architectural figures, not measurements from a live physical cluster.",
            "scaling_comparison": [
                {
                    "dataset_size_gb": 1,
                    "label": "1 GB",
                    "mapreduce_latency_sec": 42,
                    "hive_latency_sec": 18,
                    "spark_latency_sec": 4.5,
                    "spark_throughput_mbps": 228,
                    "mapreduce_throughput_mbps": 24,
                },
                {
                    "dataset_size_gb": 10,
                    "label": "10 GB",
                    "mapreduce_latency_sec": 165,
                    "hive_latency_sec": 62,
                    "spark_latency_sec": 14.2,
                    "spark_throughput_mbps": 721,
                    "mapreduce_throughput_mbps": 62,
                },
                {
                    "dataset_size_gb": 50,
                    "label": "50 GB",
                    "mapreduce_latency_sec": 590,
                    "hive_latency_sec": 210,
                    "spark_latency_sec": 46.8,
                    "spark_throughput_mbps": 1094,
                    "mapreduce_throughput_mbps": 87,
                },
                {
                    "dataset_size_gb": 100,
                    "label": "100 GB",
                    "mapreduce_latency_sec": 1120,
                    "hive_latency_sec": 385,
                    "spark_latency_sec": 84.0,
                    "spark_throughput_mbps": 1219,
                    "mapreduce_throughput_mbps": 91,
                },
                {
                    "dataset_size_gb": 500,
                    "label": "500 GB",
                    "mapreduce_latency_sec": 4950,
                    "hive_latency_sec": 1640,
                    "spark_latency_sec": 365.0,
                    "spark_throughput_mbps": 1402,
                    "mapreduce_throughput_mbps": 103,
                },
            ],
            "query_stats": [
                {
                    "workload": "Monthly Crime Aggregation (HiveQL)",
                    "engine": "Apache Hive",
                    "dataset": "100 GB (Illustrative)",
                    "latency_sec": 38.4,
                    "throughput": "2.6 GB/s",
                    "status": "Illustrative",
                },
                {
                    "workload": "500m Grid Spatial Join",
                    "engine": "Apache Spark SQL",
                    "dataset": "100 GB (Illustrative)",
                    "latency_sec": 11.2,
                    "throughput": "8.9 GB/s",
                    "status": "Illustrative",
                },
                {
                    "workload": "Pig ETL Log Normalization",
                    "engine": "Apache Pig",
                    "dataset": "100 GB (Illustrative)",
                    "latency_sec": 64.0,
                    "throughput": "1.56 GB/s",
                    "status": "Illustrative",
                },
                {
                    "workload": "Raw HDFS Word/Category Count",
                    "engine": "MapReduce",
                    "dataset": "100 GB (Illustrative)",
                    "latency_sec": 142.5,
                    "throughput": "0.70 GB/s",
                    "status": "Illustrative",
                },
            ],
            "cluster_profile": self.hadoop.get_cluster_status(),
        }

    def ingest_csv_upload(self, filename: str, raw_bytes: bytes) -> dict[str, Any]:
        text = raw_bytes.decode("utf-8-sig", errors="replace")
        reader = csv.DictReader(io.StringIO(text))
        if not reader.fieldnames:
            raise ValueError("Uploaded CSV file has no header row.")

        parsed_records: list[dict[str, Any]] = []
        for idx, row in enumerate(reader):
            norm = {k.strip().lower(): (v or "").strip() for k, v in row.items() if k}
            category = norm.get("category") or norm.get("crime_type") or norm.get("type") or "Other"
            if category not in CATEGORIES:
                matched = next((c for c in CATEGORIES if c.lower() == category.lower()), "Other")
                category = matched

            date_val = norm.get("date") or norm.get("incident_date") or "2026-11-15"
            date_val = date_val[:10]
            try:
                hour_val = int(norm.get("hour", 18))
                hour_val = max(0, min(23, hour_val))
            except ValueError:
                hour_val = 18

            zone_val = norm.get("zone") or norm.get("location") or norm.get("district") or ZONES[idx % len(ZONES)]["name"]
            grid_val = norm.get("grid_cell") or f"GRID-{['A','B','C','D'][idx % 4]}{((idx // 4) % 4) + 1}"
            try:
                sev_val = float(norm.get("severity", 0.55))
                sev_val = max(0.1, min(1.0, sev_val))
            except ValueError:
                sev_val = 0.55

            parsed_records.append(
                {
                    "id": norm.get("id") or f"CSV-{1000 + idx}",
                    "date": date_val,
                    "timestamp": f"{date_val}T{hour_val:02d}:00:00",
                    "hour": hour_val,
                    "weekday": norm.get("weekday") or "Mon",
                    "is_weekend": False,
                    "is_holiday": False,
                    "category": category,
                    "zone": zone_val,
                    "zone_id": f"Z{(idx % 8) + 1}",
                    "grid_cell": grid_val,
                    "sim_x": round(15 + ((idx * 17) % 70), 2),
                    "sim_y": round(15 + ((idx * 23) % 70), 2),
                    "weather": norm.get("weather") or "Clear",
                    "severity": round(sev_val, 2),
                    "status": norm.get("status") or "Under Investigation",
                    "source": f"CSV Upload ({filename})",
                    "description": norm.get("description") or f"Imported {category} record from {filename}",
                    "is_simulated": False,
                }
            )

            if idx >= 4999:
                break

        if not parsed_records:
            raise ValueError("Uploaded CSV contained 0 valid data rows.")

        parsed_records.sort(key=lambda r: r["timestamp"], reverse=True)
        self._records = parsed_records
        self._dataset_source = f"Uploaded CSV: {filename}"
        self._is_custom_upload = True
        processing = self.hadoop.run_pipeline(len(parsed_records), target_stage=4)

        return {
            "message": f"Successfully ingested {len(parsed_records)} records from {filename}.",
            "dataset": self.dataset_meta,
            "processing": processing,
        }

    def export_csv(
        self,
        category: str | None = None,
        location: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
        search: str | None = None,
    ) -> str:
        records = self.filter_records(category, location, start_date, end_date, search)
        output = io.StringIO()
        fieldnames = [
            "id",
            "date",
            "hour",
            "category",
            "zone",
            "grid_cell",
            "severity",
            "status",
            "weather",
            "source",
            "description",
        ]
        writer = csv.DictWriter(output, fieldnames=fieldnames)
        writer.writeheader()
        for r in records:
            writer.writerow({k: r.get(k, "") for k in fieldnames})
        return output.getvalue()


crime_service = CrimeAnalyticsService()
