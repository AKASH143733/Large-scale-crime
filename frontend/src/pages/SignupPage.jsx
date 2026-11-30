import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  AtSign,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldAlert,
  User,
  UserPlus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[A-Za-z0-9_.-]{3,30}$/;

export default function SignupPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    username: "",
    password: "",
    confirm_password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const hasMinLen = form.password.length >= 8;
  const hasLetterAndDigit = /[A-Za-z]/.test(form.password) && /\d/.test(form.password);
  const passwordsMatch =
    form.confirm_password.length > 0 && form.password === form.confirm_password;

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError("");
  };

  const validateForm = () => {
    if (form.full_name.trim().length < 2) {
      return "Full Name must be at least 2 characters.";
    }
    if (!EMAIL_PATTERN.test(form.email.trim().toLowerCase())) {
      return "Please enter a valid Email Address.";
    }
    if (!USERNAME_PATTERN.test(form.username.trim())) {
      return "Username must be 3-30 characters (letters, numbers, dots, underscores, or hyphens).";
    }
    if (!hasMinLen || !hasLetterAndDigit) {
      return "Password must be at least 8 characters and include both letters and numbers.";
    }
    if (form.password !== form.confirm_password) {
      return "Password and Confirm Password do not match.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErr = validateForm();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const normalizedEmail = form.email.trim().toLowerCase();
      await register({
        full_name: form.full_name.trim(),
        email: normalizedEmail,
        username: form.username.trim(),
        password: form.password,
        confirm_password: form.confirm_password,
      });
      navigate("/login", {
        replace: true,
        state: {
          email: normalizedEmail,
          message: `Account created for ${form.full_name.trim()}. Sign in with your credentials to access the dashboard.`,
        },
      });
    } catch (err) {
      setError(err.message || "Unable to create account. Please check your details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0B1120] text-[#F8FAFC] flex items-center justify-center px-4 py-10 sm:px-6">
      <div className="grid-backdrop pointer-events-none fixed inset-0 opacity-75" />
      <div className="animate-pulse-slow pointer-events-none fixed -right-28 -top-28 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
      <div className="animate-pulse-slow pointer-events-none fixed -bottom-28 -left-24 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />

      <div className="relative z-10 w-full max-w-lg">
        {/* Brand Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/30">
            <ShieldAlert className="h-6 w-6 text-white" />
          </div>
          <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white">
            Crime Intelligence &amp;{" "}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
              Big Data Analytics
            </span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Create an independent analyst account to access the platform
          </p>
        </div>

        {/* Signup Card */}
        <div className="glass-card-glow rounded-3xl border border-blue-500/25 p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-2.5">
            <div className="rounded-xl bg-blue-500/15 p-2 text-cyan-400">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Create New Account
              </h2>
              <p className="text-xs text-slate-400">
                All fields are required. Duplicate email registrations are blocked.
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="signup-fullname"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-fullname"
                  type="text"
                  autoComplete="name"
                  value={form.full_name}
                  onChange={(e) => updateField("full_name", e.target.value)}
                  placeholder="Akash A Dubari"
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="signup-email"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="analyst@domain.com"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-username"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Username
                </label>
                <div className="relative">
                  <AtSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="signup-username"
                    type="text"
                    autoComplete="username"
                    value={form.username}
                    onChange={(e) => updateField("username", e.target.value)}
                    placeholder="analyst_01"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-password"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => updateField("password", e.target.value)}
                  placeholder="Minimum 8 characters with letters & numbers"
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 py-2.5 pl-10 pr-11 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-cyan-300"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-confirm-password"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-confirm-password"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.confirm_password}
                  onChange={(e) => updateField("confirm_password", e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 py-2.5 pl-10 pr-11 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-cyan-300"
                  aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Live Password Rules */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 space-y-1.5 text-[11px]">
              <div className={`flex items-center gap-2 ${hasMinLen ? "text-emerald-400" : "text-slate-400"}`}>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>At least 8 characters</span>
              </div>
              <div className={`flex items-center gap-2 ${hasLetterAndDigit ? "text-emerald-400" : "text-slate-400"}`}>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>Includes both letters and numbers</span>
              </div>
              <div className={`flex items-center gap-2 ${passwordsMatch ? "text-emerald-400" : "text-slate-400"}`}>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>Passwords match</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{submitting ? "Creating Account..." : "Create Account"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-slate-800/80 pt-5 text-center">
            <p className="text-xs text-slate-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-cyan-400 transition hover:text-cyan-300"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
