const API_BASE = import.meta.env.VITE_API_URL || "/api";

function buildQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== "All") {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, options);
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const errData = await response.json();
      detail = errData.detail || detail;
    } catch {
      // ignore non-json error bodies
    }
    throw new Error(detail);
  }
  return response.json();
}

export const crimeApi = {
  getStats: (filters) => request(`/stats${buildQuery(filters)}`),
  getCategories: (filters) => request(`/categories${buildQuery(filters)}`),
  getTrends: (filters) => request(`/trends${buildQuery(filters)}`),
  getRecords: (filters) => request(`/records${buildQuery(filters)}`),
  getHotspots: (filters) => request(`/hotspots${buildQuery(filters)}`),
  getForecast: (params) => request(`/forecast${buildQuery(params)}`),
  getBenchmarks: () => request("/benchmarks"),
  getProcessingStatus: () => request("/processing-status"),
  runPipeline: (targetStage = null) =>
    request("/processing-status/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target_stage: targetStage }),
    }),
  uploadCsv: async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return request("/upload", {
      method: "POST",
      body: formData,
    });
  },
  resetDataset: () =>
    request("/dataset/reset", {
      method: "POST",
    }),
  getExportUrl: (filters) => `${API_BASE}/export${buildQuery(filters)}`,
};
