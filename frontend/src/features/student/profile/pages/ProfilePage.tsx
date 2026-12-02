import { Link } from "react-router-dom";
import { User, Mail, Building2, GraduationCap, SlidersHorizontal } from "lucide-react";
import { useAuth } from "../../../../app/AuthContext";
import { PageTransition } from "../../../../components/motion/MotionPrimitives";

export function ProfilePage() {
  const { user } = useAuth();

  return (
    <PageTransition className="max-w-3xl space-y-6">
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">STUDENT ACCOUNT</p>
        <h1 className="font-display font-bold text-3xl text-[#101713] mt-1">My Profile</h1>
      </div>

      {!user ? (
        <div className="bg-white border border-[#DFE5DE] rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm text-[#46544C]">You are currently browsing the Student Portal as a guest.</p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-[#123B2A] hover:bg-[#16865A] text-white font-semibold text-sm px-5 py-2.5 rounded-full transition"
          >
            Sign In with Demo Student Account
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-[#DFE5DE] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#123B2A] text-[#B8E6C8] grid place-items-center font-display font-bold text-xl">
              {user.name.charAt(0)}
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-[#101713]">{user.name}</h2>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#16865A]">
                {user.role.replace("_", " ")} · Demo Account
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#ECEFE9] text-sm">
            <div className="flex items-center gap-2.5 text-[#46544C]">
              <Mail size={15} className="text-[#16865A]" />
              <span>{user.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-[#46544C]">
              <User size={15} className="text-[#16865A]" />
              <span>ID: {user.studentId || "2024BTECH042"}</span>
            </div>
            <div className="flex items-center gap-2.5 text-[#46544C]">
              <GraduationCap size={15} className="text-[#16865A]" />
              <span>Course: {user.course || "B.Tech CSE"}</span>
            </div>
            <div className="flex items-center gap-2.5 text-[#46544C]">
              <Building2 size={15} className="text-[#16865A]" />
              <span>Hostel: {user.hostel || "Hostel Aravali"}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-[#ECEFE9] flex flex-wrap gap-3">
            <Link
              to="/student/preferences"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#ECEFE9] text-[#123B2A] text-xs font-semibold hover:bg-[#DFE5DE] transition"
            >
              <SlidersHorizontal size={14} /> Manage Food Preferences
            </Link>
            <Link
              to="/student/activity"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#DFE5DE] text-[#46544C] text-xs font-semibold hover:bg-[#F7F8F3] transition"
            >
              View Feedback History
            </Link>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
