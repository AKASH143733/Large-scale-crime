"""
Deterministic synthetic sample crime dataset for demonstration purposes.
All records, coordinates, and forecasts generated here are clearly marked as
sample/simulated demonstration data and not live law enforcement records.
"""

from __future__ import annotations

from datetime import datetime, timedelta
import random
from typing import Any

CATEGORIES = ["Theft", "Robbery", "Assault", "Burglary", "Fraud", "Other"]

ZONES = [
    {
        "id": "Z1",
        "name": "Central Business District",
        "grid_cells": ["GRID-B2", "GRID-C2"],
        "base_weight": 1.45,
        "x_range": (30, 58),
        "y_range": (28, 52),
        "patrol_units": 6,
    },
    {
        "id": "Z2",
        "name": "North Transit Hub",
        "grid_cells": ["GRID-B1", "GRID-C1"],
        "base_weight": 1.25,
        "x_range": (28, 62),
        "y_range": (5, 25),
        "patrol_units": 5,
    },
    {
        "id": "Z3",
        "name": "East Industrial Corridor",
        "grid_cells": ["GRID-D2", "GRID-D3"],
        "base_weight": 1.1,
        "x_range": (72, 95),
        "y_range": (30, 72),
        "patrol_units": 4,
    },
    {
        "id": "Z4",
        "name": "Westside Commercial",
        "grid_cells": ["GRID-A2", "GRID-A3"],
        "base_weight": 1.15,
        "x_range": (5, 25),
        "y_range": (28, 70),
        "patrol_units": 4,
    },
    {
        "id": "Z5",
        "name": "South Waterfront",
        "grid_cells": ["GRID-B4", "GRID-C4"],
        "base_weight": 0.95,
        "x_range": (30, 68),
        "y_range": (75, 95),
        "patrol_units": 3,
    },
    {
        "id": "Z6",
        "name": "University Precinct",
        "grid_cells": ["GRID-A1", "GRID-B3"],
        "base_weight": 1.05,
        "x_range": (8, 45),
        "y_range": (8, 68),
        "patrol_units": 4,
    },
    {
        "id": "Z7",
        "name": "Harbor Logistics Park",
        "grid_cells": ["GRID-D4", "GRID-C3"],
        "base_weight": 0.85,
        "x_range": (55, 94),
        "y_range": (55, 94),
        "patrol_units": 3,
    },
    {
        "id": "Z8",
        "name": "Tech Valley Sector",
        "grid_cells": ["GRID-D1", "GRID-A4"],
        "base_weight": 0.75,
        "x_range": (72, 94),
        "y_range": (6, 25),
        "patrol_units": 3,
    },
]

WEATHER_SIGNALS = ["Clear", "Overcast", "Rain", "Heatwave"]

CATEGORY_PROBS = {
    "Theft": 0.31,
    "Robbery": 0.14,
    "Assault": 0.17,
    "Burglary": 0.18,
    "Fraud": 0.12,
    "Other": 0.08,
}

DESCRIPTIONS = {
    "Theft": [
        "Unattended property theft near transit concourse",
        "Retail shoplifting reported at commercial plaza",
        "Bicycle / two-wheeler larceny in parking sector",
    ],
    "Robbery": [
        "Street mugging reported along pedestrian corridor",
        "Late-night convenience store hold-up alert",
        "Snatch-and-grab incident near arterial junction",
    ],
    "Assault": [
        "Altercation reported outside entertainment venue",
        "Aggravated dispute at public intersection",
        "Physical disturbance flagged by 911 dispatch",
    ],
    "Burglary": [
        "Forced entry alarm at commercial warehouse",
        "Residential break-in reported during off-peak hours",
        "Storage unit perimeter breach detected",
    ],
    "Fraud": [
        "Point-of-sale card skimming complaint filed",
        "Identity impersonation and financial wire fraud",
        "Counterfeit transaction flagged by merchant",
    ],
    "Other": [
        "Vandalism to municipal infrastructure",
        "Trespassing alert at restricted depot",
        "Noise and public order ordinance call",
    ],
}

STATUSES = ["Cleared", "Under Investigation", "Open Case", "Dispatched"]


def _coord_to_grid_cell(x: float, y: float) -> str:
    cols = ["A", "B", "C", "D"]
    rows = ["1", "2", "3", "4"]
    col_idx = min(3, max(0, int(x // 25)))
    row_idx = min(3, max(0, int(y // 25)))
    return f"GRID-{cols[col_idx]}{rows[row_idx]}"


def generate_sample_crime_records(count: int = 720) -> list[dict[str, Any]]:
    """Generate deterministic synthetic crime records over the past 180 days."""
    rng = random.Random(42026)
    base_end = datetime(2026, 11, 30, 18, 0, 0)
    categories = list(CATEGORY_PROBS.keys())
    cat_weights = list(CATEGORY_PROBS.values())
    zone_weights = [z["base_weight"] for z in ZONES]

    records: list[dict[str, Any]] = []
    # Hourly weighting favoring evening and night peaks
    hour_weights = [
        0.55, 0.45, 0.35, 0.28, 0.25, 0.30,
        0.45, 0.65, 0.85, 0.95, 1.00, 1.05,
        1.10, 1.12, 1.18, 1.25, 1.38, 1.55,
        1.78, 1.92, 2.05, 1.98, 1.65, 1.05,
    ]
    hours_pool = list(range(24))

    for i in range(count):
        days_ago = rng.randint(0, 179)
        hour = rng.choices(hours_pool, weights=hour_weights, k=1)[0]
        minute = rng.randint(0, 59)
        dt = (base_end - timedelta(days=days_ago)).replace(
            hour=hour, minute=minute, second=0, microsecond=0
        )

        zone = rng.choices(ZONES, weights=zone_weights, k=1)[0]
        x = round(rng.uniform(*zone["x_range"]), 2)
        y = round(rng.uniform(*zone["y_range"]), 2)
        grid_cell = _coord_to_grid_cell(x, y)

        category = rng.choices(categories, weights=cat_weights, k=1)[0]
        desc = rng.choice(DESCRIPTIONS[category])
        weather = rng.choices(WEATHER_SIGNALS, weights=[0.52, 0.24, 0.16, 0.08], k=1)[0]
        is_weekend = dt.weekday() >= 5
        is_holiday = (dt.day in (1, 15, 26)) and (dt.month in (1, 8, 10, 11))

        severity = {
            "Robbery": round(rng.uniform(0.72, 0.98), 2),
            "Assault": round(rng.uniform(0.65, 0.95), 2),
            "Burglary": round(rng.uniform(0.55, 0.86), 2),
            "Theft": round(rng.uniform(0.35, 0.72), 2),
            "Fraud": round(rng.uniform(0.30, 0.68), 2),
            "Other": round(rng.uniform(0.20, 0.55), 2),
        }[category]

        status = rng.choices(STATUSES, weights=[0.46, 0.28, 0.16, 0.10], k=1)[0]

        records.append(
            {
                "id": f"FIR-2026-{10000 + i}",
                "date": dt.strftime("%Y-%m-%d"),
                "timestamp": dt.isoformat(),
                "hour": hour,
                "weekday": dt.strftime("%a"),
                "is_weekend": is_weekend,
                "is_holiday": is_holiday,
                "category": category,
                "zone": zone["name"],
                "zone_id": zone["id"],
                "grid_cell": grid_cell,
                "sim_x": x,
                "sim_y": y,
                "weather": weather,
                "severity": severity,
                "status": status,
                "source": rng.choice(["FIR Records", "911 Dispatch", "CCTV Alert", "Patrol Log"]),
                "description": desc,
                "is_simulated": True,
            }
        )

    records.sort(key=lambda r: r["timestamp"], reverse=True)
    return records
