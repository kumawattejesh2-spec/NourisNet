import { useEffect, useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { Menu, X, ShieldCheck, ArrowRight } from "lucide-react";
import { NourishNetLogo } from "../components/shared/NourishNetLogo";

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinkClass = (path: string) =>
    `text-[13px] font-medium tracking-tight transition-colors ${
      location.pathname === path
        ? "text-[#123B2A] font-semibold"
        : "text-[#46544C] hover:text-[#101713]"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F3] text-[#101713]">
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "border-b border-[#DFE5DE]/90 bg-[#F7F8F3]/85 backdrop-blur-xl shadow-[0_4px_24px_rgba(16,23,19,0.04)]"
            : "border-b border-transparent bg-[#F7F8F3]/75 backdrop-blur-md"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <NourishNetLogo variant="horizontal" theme="light" size={32} />
          </Link>

          <nav className="hidden md:flex items-center gap-8" aria-label="Primary Navigation">
            <Link to="/" className={navLinkClass("/")}>
              Home
            </Link>
            <Link to="/about" className={navLinkClass("/about")}>
              About
            </Link>
            <a
              href="/#features"
              className="text-[13px] font-medium tracking-tight text-[#46544C] hover:text-[#101713] transition-colors"
            >
              Features
            </a>
            <a
              href="/#how-it-works"
              className="text-[13px] font-medium tracking-tight text-[#46544C] hover:text-[#101713] transition-colors"
            >
              How It Works
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#46544C] hover:text-[#101713] px-3.5 py-2 rounded-full border border-[#DFE5DE] bg-white/80 hover:bg-[#ECEFE9] transition-all"
            >
              <ShieldCheck size={14} className="text-[#16865A]" />
              Mess Admin Login
            </Link>
            <Link
              to="/student"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold bg-[#123B2A] hover:bg-[#16865A] text-[#F7F8F3] px-4 py-2 rounded-full shadow-sm transition-all"
            >
              Get Started <ArrowRight size={14} />
            </Link>
          </div>

          <button
            type="button"
            className="md:hidden p-2 rounded-xl border border-[#DFE5DE] bg-white text-[#101713]"
            aria-label="Toggle navigation"
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#DFE5DE] bg-white/95 backdrop-blur-xl px-4 py-4 flex flex-col gap-3">
            <Link to="/" onClick={() => setMobileOpen(false)} className="text-sm font-medium py-1.5 text-[#101713]">
              Home
            </Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="text-sm font-medium py-1.5 text-[#46544C]">
              About
            </Link>
            <a href="/#features" onClick={() => setMobileOpen(false)} className="text-sm font-medium py-1.5 text-[#46544C]">
              Features
            </a>
            <a href="/#how-it-works" onClick={() => setMobileOpen(false)} className="text-sm font-medium py-1.5 text-[#46544C]">
              How It Works
            </a>
            <div className="pt-3 border-t border-[#ECEFE9] flex flex-col gap-2">
              <Link
                to="/student"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold bg-[#123B2A] text-white px-4 py-2.5 rounded-full"
              >
                Get Started <ArrowRight size={15} />
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold bg-[#ECEFE9] text-[#123B2A] px-4 py-2.5 rounded-full"
              >
                <ShieldCheck size={15} /> Mess Admin Login
              </Link>
            </div>
          </div>
        )}
      </header>

      <div className="flex-1">
        <Outlet />
      </div>

      <footer className="bg-[#101713] text-[#DCE6DF] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-6 space-y-4">
            <NourishNetLogo variant="horizontal" theme="dark" />
            <p className="text-sm text-[#9FB0A5] max-w-md leading-relaxed">
              Better Food. Smarter Decisions. Less Waste. An AI-powered college mess management and menu recommendation
              ecosystem connecting anonymous student feedback with data-driven dining operations.
            </p>
            <p className="font-mono text-[11px] text-[#6E8075] pt-1">
              Institutional Context: JK Lakshmipat University (JKLU), Jaipur, Rajasthan, India
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8E6C8] mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm text-[#9FB0A5]">
              <li><Link to="/student" className="hover:text-white transition-colors">Student Portal</Link></li>
              <li><Link to="/student/menu" className="hover:text-white transition-colors">Today’s Menu</Link></li>
              <li><Link to="/student/weekly-menu" className="hover:text-white transition-colors">Weekly Menu</Link></li>
              <li><Link to="/student/feedback" className="hover:text-white transition-colors">Anonymous Feedback</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8E6C8] mb-4">
              Ecosystem
            </h4>
            <ul className="space-y-2.5 text-sm text-[#9FB0A5]">
              <li><Link to="/about" className="hover:text-white transition-colors">About NourishNet</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Mess Admin Login</Link></li>
              <li className="text-[#6E8075]">JKLU Central Dining Hall, Jaipur</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-5 px-4 text-center text-xs text-[#6E8075]">
          © {new Date().getFullYear()} NourishNet · JK Lakshmipat University, Jaipur · Better Food. Smarter Decisions. Less Waste.
        </div>
      </footer>
    </div>
  );
}
