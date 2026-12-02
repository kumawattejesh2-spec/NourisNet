import { useState } from "react";
import { ArrowRight, Mail, Lock, Eye, EyeOff, ShieldCheck, GraduationCap, Sparkles } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { Role, useAuth } from "../../app/AuthContext";

export function LoginPage() {
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busyRole, setBusyRole] = useState<string | null>(null);

  const redirectForRole = (role: Role) => {
    if (role === "mess_admin") navigate("/admin");
    else navigate("/student");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusyRole("form");
    try {
      const user = await login(email.trim(), password);
      redirectForRole(user.role);
    } catch (err: any) {
      setError(err?.message || "Invalid email or password.");
    } finally {
      setBusyRole(null);
    }
  };

  const handleDemoQuickLogin = async (role: Role) => {
    setError("");
    setBusyRole(role);
    try {
      const user = await demoLogin(role);
      redirectForRole(user.role);
    } catch (err: any) {
      setError(err?.message || "Could not sign in with demo account. Make sure the backend server is running.");
    } finally {
      setBusyRole(null);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto bg-white border border-[#DFE5DE] rounded-3xl p-8 shadow-[0_24px_64px_rgba(16,23,19,0.08)]">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B8E6C8]/35 text-[#123B2A] font-mono text-[11px] font-semibold mb-4">
        <Sparkles size={12} className="text-[#16865A]" />
        NOURISHNET DEMO PORTAL
      </div>

      <h1 className="font-display font-bold text-2xl text-[#101713] mb-1.5">
        Sign In to NourishNet
      </h1>
      <p className="text-sm text-[#46544C] mb-6">
        Access the Student Portal or Mess Administration console.
      </p>

      {error && (
        <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#101713] mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6C7B72]" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@nourishnet.edu"
              className="w-full pl-10 pr-3.5 py-2.5 border border-[#DFE5DE] rounded-xl text-sm bg-[#F7F8F3]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16865A]/25 focus:border-[#16865A] transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#101713] mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6C7B72]" />
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full pl-10 pr-10 py-2.5 border border-[#DFE5DE] rounded-xl text-sm bg-[#F7F8F3]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16865A]/25 focus:border-[#16865A] transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6C7B72] hover:text-[#123B2A]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={busyRole !== null}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#123B2A] hover:bg-[#16865A] text-white font-semibold text-sm transition disabled:opacity-60 shadow-sm"
        >
          {busyRole === "form" ? "Signing in..." : "Sign In"}
          <ArrowRight size={15} />
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[#ECEFE9]">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6C7B72] mb-3">
          One-Click Demo Mode Access
        </p>
        <div className="grid grid-cols-1 gap-2.5">
          <button
            type="button"
            disabled={busyRole !== null}
            onClick={() => handleDemoQuickLogin("student")}
            className="flex items-center justify-between px-4 py-3 rounded-2xl border border-[#DFE5DE] bg-[#F7F8F3] hover:bg-[#ECEFE9] text-left transition disabled:opacity-60"
          >
            <span className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-white border border-[#DFE5DE] grid place-items-center text-[#16865A]">
                <GraduationCap size={16} />
              </span>
              <span>
                <span className="block text-xs font-bold text-[#101713]">Demo Student</span>
                <span className="block text-[11px] text-[#6C7B72]">Aarav Sharma · student@nourishnet.edu</span>
              </span>
            </span>
            <span className="text-[11px] font-semibold text-[#16865A]">{busyRole === "student" ? "..." : "Enter →"}</span>
          </button>

          <button
            type="button"
            disabled={busyRole !== null}
            onClick={() => handleDemoQuickLogin("mess_admin")}
            className="flex items-center justify-between px-4 py-3 rounded-2xl border border-[#DFE5DE] bg-[#F7F8F3] hover:bg-[#ECEFE9] text-left transition disabled:opacity-60"
          >
            <span className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#123B2A] grid place-items-center text-[#B8E6C8]">
                <ShieldCheck size={16} />
              </span>
              <span>
                <span className="block text-xs font-bold text-[#101713]">Demo Mess Admin</span>
                <span className="block text-[11px] text-[#6C7B72]">Chef Rajesh Kumar · admin@nourishnet.edu</span>
              </span>
            </span>
            <span className="text-[11px] font-semibold text-[#123B2A]">{busyRole === "mess_admin" ? "..." : "Enter →"}</span>
          </button>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between text-xs text-[#6C7B72]">
        <Link to="/register" className="font-semibold text-[#16865A] hover:underline">
          New Student? Register
        </Link>
        <Link to="/student" className="font-semibold text-[#123B2A] hover:underline">
          Browse Menu as Guest →
        </Link>
      </div>
    </div>
  );
}
