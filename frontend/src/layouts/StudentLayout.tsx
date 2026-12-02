import { useState } from "react";
import { Outlet, Link, NavLink } from "react-router-dom";
import { Leaf, Lock, Menu, X, CalendarDays } from "lucide-react";

export function StudentLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const todayShort = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium px-3 py-2 rounded-xl transition-colors ${
      isActive ? "bg-[#EAF2E9] text-[#173D30] font-semibold" : "text-[#4D5D54] hover:text-[#245B45] hover:bg-[#F2F6F2]"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#26352D]">
      <header className="sticky top-0 z-40 border-b border-[#E2EAE3] bg-white/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="inline-flex items-center gap-2.5 font-['Manrope'] font-extrabold text-xl tracking-tight text-[#173D30]">
              <span className="w-9 h-9 rounded-xl bg-[#245B45] text-white grid place-items-center shadow-sm">
                <Leaf size={19} />
              </span>
              <span>
                Nourish<span className="text-[#245B45]">Net</span>
              </span>
            </Link>
            <span className="hidden sm:inline-flex items-center text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EAF2E9] text-[#245B45]">
              Student Portal
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-1.5" aria-label="Student Portal Navigation">
            <NavLink to="/student" end className={linkClass}>
              Overview
            </NavLink>
            <NavLink to="/student/menu" className={linkClass}>
              Today’s Menu
            </NavLink>
            <NavLink to="/student/weekly-menu" className={linkClass}>
              Weekly Menu
            </NavLink>
            <NavLink to="/student/feedback" className={linkClass}>
              Rate & Feedback
            </NavLink>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <span className="text-xs font-medium text-[#5F6F66] px-2.5 py-1.5 rounded-lg bg-[#FAF9F5] border border-[#E2EAE3]">
              {todayShort}
            </span>
            <Link
              to="/student/weekly-menu"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#173D30] bg-[#EAF2E9] hover:bg-[#dcecdf] px-3 py-1.5 rounded-xl border border-[#d1e5d5] transition"
            >
              <CalendarDays size={13} /> Weekly Menu
            </Link>
          </div>

          <button
            type="button"
            className="md:hidden p-2 rounded-lg border border-[#E2EAE3] bg-white"
            aria-label="Toggle student navigation"
            onClick={() => setMobileOpen(o => !o)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#E2EAE3] bg-white px-4 py-3 flex flex-col gap-1.5">
            <NavLink to="/student" end onClick={() => setMobileOpen(false)} className={linkClass}>
              Overview
            </NavLink>
            <NavLink to="/student/menu" onClick={() => setMobileOpen(false)} className={linkClass}>
              Today’s Menu
            </NavLink>
            <NavLink to="/student/weekly-menu" onClick={() => setMobileOpen(false)} className={linkClass}>
              Weekly Menu
            </NavLink>
            <NavLink to="/student/feedback" onClick={() => setMobileOpen(false)} className={linkClass}>
              Rate & Feedback
            </NavLink>
            <div className="pt-2 mt-1 border-t border-[#E2EAE3] flex items-center justify-between text-xs text-[#245B45] font-semibold">
              <span className="inline-flex items-center gap-1">
                <Lock size={12} /> Anonymous · {todayShort}
              </span>
              <Link to="/" onClick={() => setMobileOpen(false)} className="underline">
                Home
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-[#E2EAE3] bg-white py-5 px-4 text-center text-xs text-[#5F6F66]">
        Anonymous Student Portal · JK Lakshmipat University, Jaipur · No student account, name, or roll number is ever collected.
      </footer>
    </div>
  );
}
