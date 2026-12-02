import { Link } from "react-router-dom";
import { Leaf, ShieldCheck, MessageSquareHeart, CloudSun, Trash2, ArrowRight } from "lucide-react";
import { RevealOnScroll } from "../../components/motion/MotionPrimitives";

export function AboutPage() {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-14">
      <RevealOnScroll className="space-y-4">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#16865A]">
          ABOUT NOURISHNET
        </p>
        <h1 className="font-display font-bold text-3xl sm:text-5xl text-[#101713] tracking-tight leading-[1.08]">
          Thoughtful campus dining built for JK Lakshmipat University.
        </h1>
        <p className="text-base sm:text-lg text-[#46544C] leading-relaxed max-w-3xl">
          NourishNet bridges the gap between hostel students and mess operations. By making student feedback effortless
          and anonymous while giving mess administrators clear operational analytics, everyone benefits from fresher
          meals, better variety, and significantly lower food waste.
        </p>
      </RevealOnScroll>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white border border-[#DFE5DE] rounded-2xl p-6 space-y-3">
          <span className="w-10 h-10 rounded-xl bg-[#ECEFE9] text-[#123B2A] grid place-items-center">
            <MessageSquareHeart size={19} />
          </span>
          <h3 className="font-display font-bold text-lg text-[#101713]">Zero-Friction Student Participation</h3>
          <p className="text-sm text-[#46544C] leading-relaxed">
            Students never have to register, remember passwords, or share roll numbers or emails. Open the portal, check
            today’s meals, and rate any dish in seconds.
          </p>
        </div>

        <div className="bg-white border border-[#DFE5DE] rounded-2xl p-6 space-y-3">
          <span className="w-10 h-10 rounded-xl bg-[#ECEFE9] text-[#123B2A] grid place-items-center">
            <ShieldCheck size={19} />
          </span>
          <h3 className="font-display font-bold text-lg text-[#101713]">Dedicated Mess Admin Operations</h3>
          <p className="text-sm text-[#46544C] leading-relaxed">
            Mess administrators manage weekly menus, log kitchen waste, monitor stock levels, and review AI-summarized
            insights in a single secure workspace.
          </p>
        </div>

        <div className="bg-white border border-[#DFE5DE] rounded-2xl p-6 space-y-3">
          <span className="w-10 h-10 rounded-xl bg-[#ECEFE9] text-[#123B2A] grid place-items-center">
            <CloudSun size={19} />
          </span>
          <h3 className="font-display font-bold text-lg text-[#101713]">Grounded in Jaipur Weather</h3>
          <p className="text-sm text-[#46544C] leading-relaxed">
            Jaipur’s seasonal shifts—from intense summer heat to monsoon showers and cool winter mornings—directly affect
            what students enjoy eating.
          </p>
        </div>

        <div className="bg-white border border-[#DFE5DE] rounded-2xl p-6 space-y-3">
          <span className="w-10 h-10 rounded-xl bg-[#ECEFE9] text-[#123B2A] grid place-items-center">
            <Trash2 size={19} />
          </span>
          <h3 className="font-display font-bold text-lg text-[#101713]">Evidence-Based Sustainability</h3>
          <p className="text-sm text-[#46544C] leading-relaxed">
            Every recommendation explains why a change is suggested using actual stored ratings and waste percentages—no
            black-box automation.
          </p>
        </div>
      </div>

      <div className="bg-[#101713] text-[#F7F8F3] border border-white/10 rounded-3xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-2xl bg-[#123B2A] border border-[#16865A]/40 text-[#B8E6C8] grid place-items-center shrink-0">
            <Leaf size={20} />
          </span>
          <div>
            <h3 className="font-display font-bold text-lg text-white">Ready to explore today’s campus menu?</h3>
            <p className="text-sm text-[#9FB0A5]">No account needed for students.</p>
          </div>
        </div>
        <Link
          to="/student"
          className="inline-flex items-center gap-2 bg-[#16865A] hover:bg-[#1a9b68] text-white font-semibold px-5 py-3 rounded-full text-sm transition shrink-0"
        >
          Open Student Portal <ArrowRight size={15} />
        </Link>
      </div>
    </main>
  );
}
