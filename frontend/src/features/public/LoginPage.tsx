import { useState } from "react";
import { ArrowRight, Mail, Lock, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../app/AuthContext";

export function LoginPage() {
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleDemoLogin = (e: React.FormEvent) => {
    e.preventDefault();

    // Demo administrator account
    setUser({
      id: "demo-admin",
      name: "Mess Administrator",
      email: email || "admin@nourishnet.demo",
      role: "mess_admin",
      messId: "demo-mess"
    });

    navigate("/admin");
  };

  return (
    <div className="auth-card max-w-md w-full mx-auto bg-white border border-[#E2EAE3] rounded-2xl p-8 shadow-[0_18px_55px_rgba(23,61,48,0.08)]">

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF3EC] text-[#245B45] text-xs font-bold mb-4">
        <ShieldCheck size={14} />
        MESS ADMINISTRATION
      </div>

      <h1 className="font-['Manrope'] font-extrabold text-2xl text-[#173D30] mb-1.5">
        Welcome Back
      </h1>

      <p className="text-sm text-[#5F6F66] mb-6">
        Access your NourishNet administration workspace.
      </p>

      <form onSubmit={handleDemoLogin} className="space-y-4">

        <div>
          <label className="block text-xs font-bold text-[#26352D] mb-1.5">
            Admin Email Address
          </label>

          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A8A80]"
            />

            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter any email"
              className="w-full pl-10 pr-3.5 py-2.5 border border-[#D4DFD6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#245B45]/25 focus:border-[#245B45]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#26352D] mb-1.5">
            Password
          </label>

          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A8A80]"
            />

            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter any password"
              className="w-full pl-10 pr-10 py-2.5 border border-[#D4DFD6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#245B45]/25 focus:border-[#245B45]"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A8A80]"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full flex justify-center items-center gap-2 py-3 px-4 bg-[#245B45] hover:bg-[#173D30] text-white font-semibold rounded-xl text-sm transition"
        >
          Enter Admin Portal
          <ArrowRight size={16} />
        </button>

      </form>

      <div className="mt-5 p-3 rounded-xl bg-[#EAF3EC] text-center">
        <p className="text-xs text-[#245B45] font-medium">
          Demo Access · No credentials required
        </p>
      </div>

      <p className="mt-6 text-center text-xs text-[#5F6F66]">
        Students do not need an account.{" "}
        <Link
          to="/student"
          className="text-[#245B45] font-semibold hover:underline"
        >
          Open Student Portal →
        </Link>
      </p>

    </div>
  );
}