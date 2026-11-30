import { Navigate, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function SessionLoader() {
  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] flex items-center justify-center">
      <div className="glass-card-glow flex flex-col items-center gap-3 rounded-2xl border border-blue-500/25 px-8 py-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/25 animate-pulse">
          <ShieldAlert className="h-5 w-5 text-white" />
        </div>
        <p className="text-xs font-medium text-slate-300">Verifying analyst session...</p>
      </div>
    </div>
  );
}

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <SessionLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <SessionLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
