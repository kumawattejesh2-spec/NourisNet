import { Outlet, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { NourishNetLogo } from "../components/shared/NourishNetLogo";

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-[#F7F8F3] text-[#101713] flex flex-col relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[360px] rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(circle, #B8E6C8 0%, rgba(214,179,106,0.22) 55%, transparent 80%)" }}
      />

      <header className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center">
          <NourishNetLogo variant="horizontal" theme="light" size={32} />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#46544C] hover:text-[#123B2A] px-3 py-1.5 rounded-full border border-[#DFE5DE] bg-white/80 hover:bg-[#ECEFE9] transition"
        >
          <ArrowLeft size={13} /> Back to Home
        </Link>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <Outlet />
      </main>

      <footer className="relative z-10 py-5 text-center text-xs text-[#6C7B72]">
        NourishNet · JK Lakshmipat University, Jaipur
      </footer>
    </div>
  );
}
