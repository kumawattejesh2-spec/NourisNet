import { Link } from "react-router-dom";
import { ExternalLink, ShieldCheck, Menu } from "lucide-react";
import { useAuth } from "../../app/AuthContext";

export function Topbar({ onOpenMobile }: { onOpenMobile?: () => void }) {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-30 h-16 bg-[#F7F8F3]/90 backdrop-blur-xl border-b border-[#DFE5DE] flex items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
      <div className="flex items-center gap-3 min-w-0">
        {onOpenMobile && (
          <button
            type="button"
            onClick={onOpenMobile}
            className="lg:hidden p-2 rounded-xl border border-[#DFE5DE] bg-white text-[#101713]"
            aria-label="Open admin menu"
          >
            <Menu size={18} />
          </button>
        )}
        <div className="text-xs text-[#6C7B72] truncate">
          JK Lakshmipat University, Jaipur ·{" "}
          <span className="font-semibold text-[#101713]">Mess Administration</span>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <Link
          to="/student"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#DFE5DE] bg-white text-xs font-semibold text-[#123B2A] hover:bg-[#ECEFE9] transition"
        >
          <ExternalLink size={13} /> <span className="hidden sm:inline">View Student Portal</span>
        </Link>
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#101713]">
          <div className="w-8 h-8 rounded-full bg-[#ECEFE9] border border-[#DFE5DE] text-[#123B2A] grid place-items-center">
            <ShieldCheck size={14} />
          </div>
          <span className="hidden sm:inline">{user?.name || "Mess Admin"}</span>
        </div>
      </div>
    </header>
  );
}
