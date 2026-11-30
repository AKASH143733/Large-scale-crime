# Large-Scale Crime Data Processing & Demand Forecasting

**Distributed Law Enforcement Analytics Using the Apache Hadoop Ecosystem**

🌐 **Live Website:** [https://crime-intel-hadoop.onrender.com](https://crime-intel-hadoop.onrender.com)  
📦 **GitHub Repository:** [https://github.com/AKASH143733/Large-scale-crime](https://github.com/AKASH143733/Large-scale-crime)

An enterprise-grade, dark-themed Crime Intelligence & Big Data Analytics web platform built with **React.js, Tailwind CSS, Recharts, Lucide React**, and a modular **Python Flask + SQLite + Werkzeug** backend structured for future Apache Hadoop / HDFS / Spark cluster integration.

---

## Project Modules

1. **Landing Page (`/`)**: Hero overview, animated analytics grid, live temporal chart preview, and Apache Hadoop stack badges.
2. **Dashboard Overview (`/dashboard`)**: KPI cards (Total Crime Records, Cases Analyzed, Active Hotspots, Predicted Crime Demand, Processing Status, Hadoop Cluster Status) and 4 interactive Recharts visualizations.
3. **Crime Data Analytics (`/analytics`)**: Category, date range, location, and search filtering with interactive Bar, Pie, and Line charts, paginated record explorer, CSV upload, and CSV report export.
4. **Hadoop Ecosystem Architecture (`/architecture`)**: Interactive layered topology connecting Data Sources, Sqoop/Flume Ingestion, HDFS (NameNode/DataNodes), YARN, MapReduce/Pig/Hive, HBase, Spark/MLlib, and Intelligence Outputs with animated data-flow connectors and a component inspector.
5. **Crime Data Processing Pipeline (`/pipeline`)**: 4-stage interactive workflow (Ingestion → Storage → ETL & Query → Forecasting) with simulated pipeline execution logs and reference job scripts.
6. **Crime Hotspot Detection (`/hotspots`)**: Simulated 2km × 2km metro precinct spatial grid partitioned into 500m × 500m cells (`GRID-A1` to `GRID-D4`), toggleable heatmap/grid layers, and area-wise statistics.
7. **Predictive Crime Analytics (`/predictive`)**: Simulated spatiotemporal crime demand forecasting demonstrating 500m grid partitioning, temporal feature engineering (hour, weekday, holiday, weather), and Random Forest / ARIMA / Spark MLlib comparisons.
8. **Performance Benchmark (`/benchmarks`)**: Illustrative scaling comparison across 1 GB–500 GB datasets for MapReduce, Apache Hive, and Apache Spark SQL.
9. **Technology Stack (`/tech-stack`)**: Filterable architecture cards detailing Apache Hadoop, HDFS, YARN, MapReduce, Spark, Hive, Pig, Sqoop, Flume, and HBase.
10. **About Project (`/about`)**: Project domain, objective, team members, and faculty guide attribution.

> **Demonstration Data Notice**: Unless you upload a custom CSV file via the **Upload CSV** workflow, all crime records, spatial hotspot coordinates, forecasts, cluster metrics, and benchmarks are synthetic/illustrative sample data clearly labeled in the UI.

---

## Project Structure

```text
crime-intel-hadoop/
├── backend/
│   ├── requirements.txt
│   └── app/
│       ├── main.py                  # FastAPI entry point & CORS config
│       ├── data/
│       │   └── sample_crime_data.py # Deterministic synthetic dataset generator
│       ├── routers/
│       │   └── crime_router.py      # REST API endpoints (/api/*)
│       └── services/
│           ├── crime_service.py     # Filtering, hotspot grid, forecast, CSV ingest/export
│           └── hadoop_adapter.py    # Modular Hadoop/Spark integration boundary
└── frontend/
    ├── package.json
    ├── vite.config.js               # Proxies /api to http://127.0.0.1:8000
    └── src/
        ├── App.jsx
        ├── services/api.js
        ├── components/
        └── pages/
```

---

## Installation & Execution

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** and **npm**

### 1. Start the Flask Backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:
- **Windows (PowerShell)**: `.\.venv\Scripts\Activate.ps1`
- **macOS / Linux**: `source .venv/bin/activate`

Install dependencies and start the Flask server:
```bash
pip install -r requirements.txt
python run.py
```

The backend API and SQLite user authentication service will run at `http://127.0.0.1:8000` (health check: `http://127.0.0.1:8000/api/health`).

### 2. Start the React Frontend

In a new terminal:
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. (Vite automatically proxies `/api/*` requests to `http://127.0.0.1:8000`.)

### 3. Production Build Check

```bash
cd frontend
npm run build
```

---

## Permanent Live Deployment (Render)

- **Live Website URL:** https://crime-intel-hadoop.onrender.com
- **GitHub Repository:** https://github.com/AKASH143733/Large-scale-crime

This repository includes a [`render.yaml`](./render.yaml) Blueprint where Flask + Gunicorn serves both the API (`/api/*`) and the compiled React SPA (`frontend/dist`) on a single permanent `https://` URL.

1. Open **[Deploy to Render](https://render.com/deploy?repo=https://github.com/AKASH143733/Large-scale-crime)** and sign in with GitHub.
2. Click **Apply** to deploy `crime-intel-hadoop` using [`render.yaml`](./render.yaml).
3. Copy your live `https://crime-intel-hadoop.onrender.com` URL into the GitHub repository **About → Website** field.

---

## Key Backend API Endpoints

- `GET /api/health` — Service health check
- `GET /api/stats` — KPI summary, cluster status, and pipeline status (supports filters)
- `GET /api/categories` — Crime distribution across categories
- `GET /api/trends` — Monthly trends, 24-hour pattern, and location distribution
- `GET /api/records` — Filtered & paginated incident records
- `GET /api/hotspots` — 500m spatial grid cells and zone statistics
- `GET /api/forecast` — Simulated spatiotemporal forecast (`algorithm`, `grid_cell`, `weather`, `is_holiday`, `horizon_days`)
- `GET /api/benchmarks` — Illustrative latency and throughput scaling scenarios
- `GET /api/processing-status` & `POST /api/processing-status/run` — 4-stage pipeline status & simulated execution
- `POST /api/upload` — Upload a `.csv` crime dataset (`date, hour, category, zone, grid_cell, severity, status, description`)
- `POST /api/dataset/reset` — Restore default sample demonstration dataset
- `GET /api/export` — Download filtered crime analytics report as CSV

---

## Project Team & Guidance

- **Project Team**: Aishwarya B M, Aishwarya H D, Akash A Dubari, Akash T K, Akshata
- **Project Guide**: Kavya M, Assistant Professor, Department of Computer Science and Engineering
