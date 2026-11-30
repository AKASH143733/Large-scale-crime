import { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import DashboardLayout from "./components/DashboardLayout";
import UploadModal from "./components/UploadModal";
import { ProtectedRoute, PublicOnlyRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ProfilePage from "./pages/ProfilePage";
import LandingPage from "./pages/LandingPage";
import DashboardOverview from "./pages/DashboardOverview";
import CrimeAnalyticsPage from "./pages/CrimeAnalyticsPage";
import ArchitecturePage from "./pages/ArchitecturePage";
import PipelinePage from "./pages/PipelinePage";
import HotspotDetectionPage from "./pages/HotspotDetectionPage";
import PredictiveAnalyticsPage from "./pages/PredictiveAnalyticsPage";
import BenchmarksPage from "./pages/BenchmarksPage";
import TechStackPage from "./pages/TechStackPage";
import AboutProjectPage from "./pages/AboutProjectPage";
import { crimeApi } from "./services/api";

function ProtectedDashboardShell() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [datasetMeta, setDatasetMeta] = useState(null);

  const loadMeta = useCallback(() => {
    crimeApi
      .getProcessingStatus()
      .then((res) => setDatasetMeta(res.dataset))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadMeta();
  }, [loadMeta, refreshKey]);

  const handleUploadSuccess = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <>
      <DashboardLayout
        datasetMeta={datasetMeta}
        onOpenUpload={() => setUploadOpen(true)}
      >
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/dashboard"
            element={<DashboardOverview refreshKey={refreshKey} />}
          />
          <Route
            path="/analytics"
            element={
              <CrimeAnalyticsPage
                refreshKey={refreshKey}
                onOpenUpload={() => setUploadOpen(true)}
              />
            }
          />
          <Route path="/architecture" element={<ArchitecturePage />} />
          <Route
            path="/pipeline"
            element={
              <PipelinePage
                refreshKey={refreshKey}
                onOpenUpload={() => setUploadOpen(true)}
              />
            }
          />
          <Route
            path="/hotspots"
            element={<HotspotDetectionPage refreshKey={refreshKey} />}
          />
          <Route
            path="/predictive"
            element={<PredictiveAnalyticsPage refreshKey={refreshKey} />}
          />
          <Route path="/benchmarks" element={<BenchmarksPage />} />
          <Route path="/tech-stack" element={<TechStackPage />} />
          <Route path="/about" element={<AboutProjectPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </DashboardLayout>

      <UploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSuccess={handleUploadSuccess}
        datasetMeta={datasetMeta}
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicOnlyRoute>
                <SignupPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <ProtectedDashboardShell />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
