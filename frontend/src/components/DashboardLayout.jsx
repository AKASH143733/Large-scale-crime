import { useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Cpu,
  Database,
  Download,
  Gauge,
  GitBranch,
  Home,
  Info,
  Layers,
  MapPin,
  Menu,
  ShieldAlert,
  TrendingUp,
  Upload,
  X,
} from "lucide-react";
import { crimeApi } from "../services/api";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/dashboard", label: "Dashboard Overview", icon: Activity },
  { to: "/analytics", label: "Crime Data Analytics", icon: BarChart3 },
  { to: "/architecture", label: "Hadoop Architecture", icon: Layers },
  { to: "/pipeline", label: "Processing Pipeline", icon: GitBranch },
  { to: "/hotspots", label: "Hotspot Detection", icon: MapPin },
  { to: "/predictive", label: "Predictive ML Analytics", icon: TrendingUp },
  { to: "/benchmarks", label: "Performance Benchmark", icon: Gauge },
  { to: "/tech-stack", label: "Technology Stack", icon: Cpu },
  { to: "/about", label: "About Project", icon: Info },
];

export default function DashboardLayout({
  children,
  datasetMeta,
  onOpenUpload,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const currentNav =
    NAV_ITEMS.find((item) => item.to === location.pathname) || NAV_ITEMS[0];

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <Link
        to="/"
        onClick={() => setMobileOpen(false)}
        className="flex items-center gap-3 border-b border-slate-800/80 px-5 py-5"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/25">
          <ShieldAlert className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="font-display text-sm font-bold leading-tight text-white">
            CrimeIntel<span className="text-cyan-400">.BD</span>
          </p>
          <p className="text-[11px] text-slate-400">Apache Hadoop Suite</p>
        </div>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          Intelligence Modules
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? "border border-blue-500/35 bg-blue-500/15 text-white shadow-sm shadow-blue-500/10"
                    : "border border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/80 p-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
          <div className="flex items-center gap-2 text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-medium">
              {datasetMeta?.is_custom_upload ? "Custom CSV Active" : "Sample Data Mode"}
            </span>
          </div>
          <p className="mt-1 truncate text-[11px] text-slate-400">
            {datasetMeta?.total_loaded_records ?? 720} records loaded
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col border-r border-slate-800/80 bg-[#0D1526]/95 backdrop-blur-xl z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col border-r border-slate-800 bg-[#0D1526]">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-[#0B1120]/85 px-4 py-3.5 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-slate-300 hover:text-white lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-base font-bold text-white sm:text-lg">
                {currentNav.label}
              </h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                Large-Scale Crime Data Processing &amp; Demand Forecasting
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              <Database className="h-3.5 w-3.5" />
              {datasetMeta?.is_custom_upload ? "Uploaded CSV" : "Sample Demonstration Data"}
            </span>

            <button
              onClick={onOpenUpload}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#151F32] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-blue-500/50 hover:text-white"
            >
              <Upload className="h-3.5 w-3.5 text-cyan-400" />
              <span>Upload CSV</span>
            </button>

            <a
              href={crimeApi.getExportUrl({})}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600/90 px-3 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-500"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export Report</span>
            </a>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
