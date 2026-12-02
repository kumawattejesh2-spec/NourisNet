import { Link } from "react-router-dom";
import { Leaf, ShieldCheck, MessageSquareHeart, CloudSun, Trash2, ArrowRight } from "lucide-react";

export function AboutPage() {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-[#245B45]">ABOUT NOURISHNET</p>
        <h1 className="font-['Manrope'] font-extrabold text-3xl sm:text-5xl text-[#173D30] tracking-tight">
          Thoughtful campus dining built for JK Lakshmipat University.
        </h1>
        <p className="text-base sm:text-lg text-[#55665C] leading-relaxed max-w-3xl">
          NourishNet bridges the gap between hostel students and mess operations. By making student feedback effortless
          and anonymous while giving mess administrators clear operational analytics, everyone benefits from fresher
          meals, better variety, and significantly lower food waste.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-6 space-y-3">
          <span className="w-10 h-10 rounded-xl bg-[#EAF3EC] text-[#245B45] grid place-items-center">
            <MessageSquareHeart size={20} />
          </span>
          <h3 className="font-['Manrope'] font-bold text-lg text-[#173D30]">Zero-Friction Student Participation</h3>
          <p className="text-sm text-[#5F6F66] leading-relaxed">
            Students never have to register, remember passwords, or share roll numbers or emails. Open the portal, check
            today’s meals, and rate any dish in seconds.
          </p>
        </div>

        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-6 space-y-3">
          <span className="w-10 h-10 rounded-xl bg-[#EAF3EC] text-[#245B45] grid place-items-center">
            <ShieldCheck size={20} />
          </span>
          <h3 className="font-['Manrope'] font-bold text-lg text-[#173D30]">Dedicated Mess Admin Operations</h3>
          <p className="text-sm text-[#5F6F66] leading-relaxed">
            Mess administrators manage weekly menus, log kitchen waste, monitor stock levels, and review AI-summarized
            insights in a single secure workspace.
          </p>
        </div>

        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-6 space-y-3">
          <span className="w-10 h-10 rounded-xl bg-[#EAF3EC] text-[#245B45] grid place-items-center">
            <CloudSun size={20} />
          </span>
          <h3 className="font-['Manrope'] font-bold text-lg text-[#173D30]">Grounded in Jaipur Weather</h3>
          <p className="text-sm text-[#5F6F66] leading-relaxed">
            Jaipur’s seasonal shifts—from intense summer heat to monsoon showers and cool winter mornings—directly affect
            what students enjoy eating.
          </p>
        </div>

        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-6 space-y-3">
          <span className="w-10 h-10 rounded-xl bg-[#EAF3EC] text-[#245B45] grid place-items-center">
            <Trash2 size={20} />
          </span>
          <h3 className="font-['Manrope'] font-bold text-lg text-[#173D30]">Evidence-Based Sustainability</h3>
          <p className="text-sm text-[#5F6F66] leading-relaxed">
            Every recommendation explains why a change is suggested using actual stored ratings and waste percentages—no
            black-box automation.
          </p>
        </div>
      </div>

      <div className="bg-[#EAF3EC] border border-[#D4E6D8] rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Leaf className="text-[#245B45]" size={24} />
          <div>
            <h3 className="font-['Manrope'] font-bold text-lg text-[#173D30]">Ready to explore today’s campus menu?</h3>
            <p className="text-sm text-[#4D6256]">No account needed for students.</p>
          </div>
        </div>
        <Link
          to="/student"
          className="inline-flex items-center gap-2 bg-[#245B45] hover:bg-[#173D30] text-white font-semibold px-5 py-3 rounded-xl text-sm transition"
        >
          Open Student Portal <ArrowRight size={16} />
        </Link>
      </div>
    </main>
  );
}
