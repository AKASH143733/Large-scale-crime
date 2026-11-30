import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../services/api";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const initialEmail = location.state?.email || "";
  const initialBanner = location.state?.message || "";

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState(initialBanner);

  // Forgot Password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetForm, setResetForm] = useState({
    email: "",
    username: "",
    new_password: "",
    confirm_password: "",
  });
  const [showResetPwd, setShowResetPwd] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState("");

  const redirectTarget = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      await login({
        email: trimmedEmail,
        password,
        remember_me: rememberMe,
      });
      navigate(redirectTarget === "/login" || redirectTarget === "/signup" ? "/dashboard" : redirectTarget, {
        replace: true,
      });
    } catch (err) {
      setError(err.message || "Invalid email address or password.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setResetError("");

    const trimmedEmail = resetForm.email.trim().toLowerCase();
    const trimmedUser = resetForm.username.trim();
    if (!EMAIL_PATTERN.test(trimmedEmail) || !trimmedUser) {
      setResetError("Enter both your registered email address and username.");
      return;
    }
    if (resetForm.new_password.length < 8) {
      setResetError("New password must be at least 8 characters long.");
      return;
    }
    if (resetForm.new_password !== resetForm.confirm_password) {
      setResetError("New password and confirmation do not match.");
      return;
    }

    setResetLoading(true);
    try {
      const res = await authApi.forgotPassword({
        email: trimmedEmail,
        username: trimmedUser,
        new_password: resetForm.new_password,
        confirm_password: resetForm.confirm_password,
      });
      setEmail(trimmedEmail);
      setPassword("");
      setSuccessMsg(res.message || "Password reset successfully. Please log in.");
      setForgotOpen(false);
      setResetForm({ email: "", username: "", new_password: "", confirm_password: "" });
    } catch (err) {
      setResetError(err.message || "Unable to reset password.");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0B1120] text-[#F8FAFC] flex items-center justify-center px-4 py-10 sm:px-6">
      <div className="grid-backdrop pointer-events-none fixed inset-0 opacity-75" />
      <div className="animate-pulse-slow pointer-events-none fixed -right-28 -top-28 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
      <div className="animate-pulse-slow pointer-events-none fixed -bottom-28 -left-24 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />

      <div className="relative z-10 w-full max-w-5xl grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Brand & Platform Context Panel */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/30">
              <ShieldAlert className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="font-display text-lg font-bold tracking-tight text-white">
                CrimeIntel<span className="text-cyan-400">.BD</span>
              </p>
              <p className="text-xs text-slate-400">Apache Hadoop Intelligence Suite</p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            Authenticated Analytics Workspace
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:leading-[1.15]">
              Crime Intelligence &amp;{" "}
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
                Big Data Analytics
              </span>
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Sign in with your analyst credentials to access distributed crime dashboards,
              500m spatial hotspot grids, Hadoop pipeline telemetry, and Spark MLlib forecasts.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center gap-2 text-cyan-400">
                <UserCheck className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Multi-User Access
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Independent analyst accounts with isolated session cookies and SQLite persistence.
              </p>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center gap-2 text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Protected Endpoints
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Werkzeug password hashing and session-gated REST APIs safeguard every workspace view.
              </p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400">
            <Database className="h-3.5 w-3.5 text-blue-400" />
            <span>HDFS · YARN · MapReduce · Apache Spark · Hive · Pig · HBase</span>
          </div>
        </div>

        {/* Login Form Card */}
        <div className="lg:col-span-6">
          <div className="glass-card-glow rounded-3xl border border-blue-500/25 p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-white">
                Analyst Sign In
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Enter your registered email and password to open the dashboard.
              </p>
            </div>

            {successMsg && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-3 text-xs text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{successMsg}</span>
              </div>
            )}

            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="analyst@crimeintel.org"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 py-2.5 pl-10 pr-11 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-cyan-300"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300 select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-500 focus:ring-cyan-500/30"
                  />
                  <span>Remember Me</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setResetError("");
                    setResetForm((prev) => ({ ...prev, email: email.trim() }));
                    setForgotOpen(true);
                  }}
                  className="text-xs font-medium text-cyan-400 transition hover:text-cyan-300"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>{submitting ? "Signing In..." : "Login to Dashboard"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 border-t border-slate-800/80 pt-5 text-center">
              <p className="text-xs text-slate-400">
                New analyst or team member?{" "}
                <Link
                  to="/signup"
                  className="font-semibold text-cyan-400 transition hover:text-cyan-300"
                >
                  Create New Account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="glass-card-glow w-full max-w-md rounded-2xl border border-blue-500/30 p-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-cyan-500/15 p-2 text-cyan-400">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    Reset Account Password
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Verify your email and username to set a new password
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close password reset modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {resetError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{resetError}</span>
              </div>
            )}

            <form onSubmit={handleForgotSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Registered Email Address
                </label>
                <input
                  type="email"
                  value={resetForm.email}
                  onChange={(e) =>
                    setResetForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="analyst@crimeintel.org"
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Username
                </label>
                <input
                  type="text"
                  value={resetForm.username}
                  onChange={(e) =>
                    setResetForm((p) => ({ ...p, username: e.target.value }))
                  }
                  placeholder="Your account username"
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showResetPwd ? "text" : "password"}
                    value={resetForm.new_password}
                    onChange={(e) =>
                      setResetForm((p) => ({ ...p, new_password: e.target.value }))
                    }
                    placeholder="At least 8 chars, letter & number"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 px-3.5 py-2 pr-10 text-sm text-white outline-none focus:border-cyan-400"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPwd((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-300"
                    aria-label={showResetPwd ? "Hide new password" : "Show new password"}
                  >
                    {showResetPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Confirm New Password
                </label>
                <input
                  type={showResetPwd ? "text" : "password"}
                  value={resetForm.confirm_password}
                  onChange={(e) =>
                    setResetForm((p) => ({ ...p, confirm_password: e.target.value }))
                  }
                  placeholder="Repeat new password"
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  required
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60"
                >
                  {resetLoading ? "Resetting..." : "Reset Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
