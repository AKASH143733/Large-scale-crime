import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  AtSign,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Mail,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../services/api";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CI";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDate(isoStr) {
  if (!isoStr) return "Current session";
  try {
    return new Date(isoStr).toLocaleString();
  } catch {
    return isoStr;
  }
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateProfile, logout } = useAuth();

  const [profileForm, setProfileForm] = useState({
    full_name: user?.full_name || "",
    username: user?.username || "",
    role: user?.role || "Crime Intelligence Analyst",
    department: user?.department || "Big Data & Hadoop Analytics Unit",
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const [pwdForm, setPwdForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [showPwd, setShowPwd] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdError, setPwdError] = useState("");
  const [pwdSuccess, setPwdSuccess] = useState("");

  useEffect(() => {
    if (user) {
      setProfileForm({
        full_name: user.full_name || "",
        username: user.username || "",
        role: user.role || "Crime Intelligence Analyst",
        department: user.department || "Big Data & Hadoop Analytics Unit",
      });
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess("");
    setProfileSaving(true);
    try {
      const res = await updateProfile({
        full_name: profileForm.full_name.trim(),
        username: profileForm.username.trim(),
        role: profileForm.role.trim(),
        department: profileForm.department.trim(),
      });
      setProfileSuccess(res.message || "Profile updated successfully.");
    } catch (err) {
      setProfileError(err.message || "Failed to update profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwdError("");
    setPwdSuccess("");

    if (!pwdForm.current_password) {
      setPwdError("Current password is required.");
      return;
    }
    if (pwdForm.new_password.length < 8) {
      setPwdError("New password must be at least 8 characters long.");
      return;
    }
    if (pwdForm.new_password !== pwdForm.confirm_password) {
      setPwdError("New password and confirmation do not match.");
      return;
    }

    setPwdSaving(true);
    try {
      const res = await authApi.changePassword(pwdForm);
      setPwdSuccess(res.message || "Password changed successfully.");
      setPwdForm({ current_password: "", new_password: "", confirm_password: "" });
    } catch (err) {
      setPwdError(err.message || "Unable to update password.");
    } finally {
      setPwdSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="space-y-6">
      {/* Profile Summary Header */}
      <section className="glass-card-glow rounded-2xl border border-blue-500/25 p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 font-display text-xl font-bold text-white shadow-lg shadow-blue-500/25">
              {getInitials(user?.full_name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-xl font-bold text-white">
                  {user?.full_name}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  <ShieldCheck className="h-3 w-3" />
                  Authenticated Session
                </span>
              </div>
              <p className="mt-0.5 text-sm text-cyan-300">@{user?.username}</p>
              <p className="mt-0.5 text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>

        <div className="mt-5 grid gap-3 border-t border-slate-800/80 pt-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <p className="text-[11px] text-slate-400">Role</p>
            <p className="mt-1 text-xs font-semibold text-slate-100">{user?.role}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <p className="text-[11px] text-slate-400">Unit / Department</p>
            <p className="mt-1 text-xs font-semibold text-slate-100">{user?.department}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <p className="text-[11px] text-slate-400 flex items-center gap-1">
              <Calendar className="h-3 w-3 text-cyan-400" />
              Last Login
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-100">
              {formatDate(user?.last_login_at)}
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile Information Editor */}
        <section className="glass-card rounded-2xl border border-slate-800/90 p-6">
          <div className="mb-5 flex items-center gap-2.5 border-b border-slate-800 pb-4">
            <div className="rounded-xl bg-blue-500/15 p-2 text-blue-400">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-white">
                Profile Information
              </h3>
              <p className="text-xs text-slate-400">
                Manage your analyst identity and workspace details
              </p>
            </div>
          </div>

          {profileError && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{profileError}</span>
            </div>
          )}

          {profileSuccess && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{profileSuccess}</span>
            </div>
          )}

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                User Name (Full Name)
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={profileForm.full_name}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, full_name: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 py-2.5 pl-10 pr-4 text-sm text-white outline-none transition focus:border-cyan-400"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full cursor-not-allowed rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 pl-10 pr-4 text-sm text-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Username
              </label>
              <div className="relative">
                <AtSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={profileForm.username}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, username: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 py-2.5 pl-10 pr-4 text-sm text-white outline-none transition focus:border-cyan-400"
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Role
                </label>
                <div className="relative">
                  <Briefcase className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={profileForm.role}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, role: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 py-2.5 pl-10 pr-3 text-sm text-white outline-none transition focus:border-cyan-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Department
                </label>
                <div className="relative">
                  <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={profileForm.department}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, department: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 py-2.5 pl-10 pr-3 text-sm text-white outline-none transition focus:border-cyan-400"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between text-xs text-slate-400">
              <span>Account Created: {formatDate(user?.created_at)}</span>
              <button
                type="submit"
                disabled={profileSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500 disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{profileSaving ? "Saving..." : "Save Profile"}</span>
              </button>
            </div>
          </form>
        </section>

        {/* Change Password Section */}
        <section className="glass-card rounded-2xl border border-slate-800/90 p-6 flex flex-col justify-between">
          <div>
            <div className="mb-5 flex items-center gap-2.5 border-b border-slate-800 pb-4">
              <div className="rounded-xl bg-cyan-500/15 p-2 text-cyan-400">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Change Password
                </h3>
                <p className="text-xs text-slate-400">
                  Passwords are hashed securely via Werkzeug before SQLite storage
                </p>
              </div>
            </div>

            {pwdError && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{pwdError}</span>
              </div>
            )}

            {pwdSuccess && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{pwdSuccess}</span>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showPwd.current ? "text" : "password"}
                    value={pwdForm.current_password}
                    onChange={(e) =>
                      setPwdForm((p) => ({ ...p, current_password: e.target.value }))
                    }
                    placeholder="Enter current password"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 px-3.5 py-2.5 pr-10 text-sm text-white outline-none transition focus:border-cyan-400"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((s) => ({ ...s, current: !s.current }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-300"
                    aria-label={showPwd.current ? "Hide current password" : "Show current password"}
                  >
                    {showPwd.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPwd.next ? "text" : "password"}
                    value={pwdForm.new_password}
                    onChange={(e) =>
                      setPwdForm((p) => ({ ...p, new_password: e.target.value }))
                    }
                    placeholder="Minimum 8 characters with letters & numbers"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 px-3.5 py-2.5 pr-10 text-sm text-white outline-none transition focus:border-cyan-400"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((s) => ({ ...s, next: !s.next }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-300"
                    aria-label={showPwd.next ? "Hide new password" : "Show new password"}
                  >
                    {showPwd.next ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showPwd.confirm ? "text" : "password"}
                    value={pwdForm.confirm_password}
                    onChange={(e) =>
                      setPwdForm((p) => ({ ...p, confirm_password: e.target.value }))
                    }
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/75 px-3.5 py-2.5 pr-10 text-sm text-white outline-none transition focus:border-cyan-400"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((s) => ({ ...s, confirm: !s.confirm }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-300"
                    aria-label={showPwd.confirm ? "Hide confirm password" : "Show confirm password"}
                  >
                    {showPwd.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={pwdSaving}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:brightness-110 disabled:opacity-60"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>{pwdSaving ? "Updating..." : "Update Password"}</span>
                </button>
              </div>
            </form>
          </div>

          <div className="mt-6 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-slate-200">End Active Session</p>
              <p className="text-[11px] text-slate-400">
                Sign out and switch to another registered user account.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
