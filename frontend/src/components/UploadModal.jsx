import { useState } from "react";
import { Upload, X, RotateCcw, CheckCircle2, AlertCircle, FileSpreadsheet } from "lucide-react";
import { crimeApi } from "../services/api";

export default function UploadModal({ isOpen, onClose, onSuccess, datasetMeta }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen) return null;

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Select a .csv file first.");
      return;
    }
    setUploading(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await crimeApi.uploadCsv(file);
      setSuccessMsg(res.message);
      setFile(null);
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message || "Failed to upload CSV dataset.");
    } finally {
      setUploading(false);
    }
  };

  const handleReset = async () => {
    setUploading(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await crimeApi.resetDataset();
      setSuccessMsg(res.message);
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message || "Failed to reset sample dataset.");
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = () => {
    const csv = [
      "id,date,hour,category,zone,grid_cell,severity,status,weather,description",
      "FIR-9001,2026-11-28,21,Theft,Central Business District,GRID-B2,0.62,Under Investigation,Clear,Retail larceny near transit concourse",
      "FIR-9002,2026-11-29,23,Robbery,North Transit Hub,GRID-C1,0.88,Open Case,Rain,Street hold-up near main terminal",
      "FIR-9003,2026-11-30,14,Fraud,Westside Commercial,GRID-A2,0.48,Cleared,Overcast,POS skimming complaint reported",
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "sample_crime_upload_template.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="glass-card-glow w-full max-w-lg rounded-2xl p-6">
        <div className="flex items-center justify-between border-b border-slate-700/60 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-blue-500/15 p-2 text-blue-400">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Ingest Crime CSV Dataset
              </h3>
              <p className="text-xs text-slate-400">
                Active Source: {datasetMeta?.source_label || "Sample Demonstration Dataset"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close upload dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleUpload} className="mt-5 space-y-4">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-700 bg-slate-900/50 p-6 text-center transition hover:border-blue-500/60 hover:bg-slate-900/80">
            <Upload className="mb-2 h-8 w-8 text-cyan-400" />
            <span className="text-sm font-medium text-slate-200">
              {file ? file.name : "Choose a crime dataset (.csv)"}
            </span>
            <span className="mt-1 text-xs text-slate-400">
              Supports columns: date, hour, category, zone, grid_cell, severity, status, description
            </span>
            <input
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                setError("");
                setSuccessMsg("");
              }}
            />
          </label>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={downloadTemplate}
                className="rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-white"
              >
                Download CSV Template
              </button>
              {datasetMeta?.is_custom_upload && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={uploading}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200 transition hover:bg-amber-500/20 disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore Sample Data
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500 disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "Ingesting..." : "Ingest into Pipeline"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
