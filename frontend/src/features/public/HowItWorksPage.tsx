import { Link } from "react-router-dom";
import { ArrowRight, MessageSquareHeart, Database, BrainCircuit, Sparkles, ClipboardCheck, Utensils } from "lucide-react";
import { RevealOnScroll, StaggerContainer, StaggerItem, HoverCard } from "../../components/motion/MotionPrimitives";

const steps = [
  {
    icon: MessageSquareHeart,
    num: "01",
    title: "Student Feedback",
    desc: "Students browse today's and weekly menus without logging in and submit 1–5 star dish ratings, optional observations, and improvement notes."
  },
  {
    icon: Database,
    num: "02",
    title: "Data Collection",
    desc: "NourishNet persistently records published menus, dish-level ratings, Jaipur 7-day Open-Meteo weather forecasts (admin-only), and prepared vs. discarded waste logs."
  },
  {
    icon: BrainCircuit,
    num: "03",
    title: "AI Analysis",
    desc: "Modular services (FeedbackAnalysisService, WeatherIntelligenceService, WasteAnalysisService) identify recurring complaints, high-waste dishes, and preference patterns."
  },
  {
    icon: Sparkles,
    num: "04",
    title: "Smart Suggestions",
    desc: "MenuRecommendationService generates explainable dish rotation and portion-sizing suggestions backed by real evidence."
  },
  {
    icon: ClipboardCheck,
    num: "05",
    title: "Admin Approval",
    desc: "Mess administrators review, accept, modify, or reject suggestions. NourishNet never alters or publishes menus automatically."
  },
  {
    icon: Utensils,
    num: "06",
    title: "Improved Menu Planning",
    desc: "Once published by the mess admin, the updated schedule immediately reflects on the Student Portal across Breakfast, Lunch, Evening Snacks, and Dinner."
  }
];

export function HowItWorksPage() {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <RevealOnScroll className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-[#245B45]">SYSTEM ARCHITECTURE</p>
        <h1 className="font-['Manrope'] font-extrabold text-3xl sm:text-5xl text-[#173D30] tracking-tight">
          How NourishNet Works
        </h1>
        <p className="text-base text-[#55665C] max-w-2xl">
          A closed-loop feedback and decision workflow designed around student privacy and administrator control.
        </p>
      </RevealOnScroll>

      <StaggerContainer className="space-y-4">
        {steps.map(s => (
          <StaggerItem key={s.num}>
            <HoverCard className="bg-white border border-[#E2EAE3] rounded-2xl p-6 flex flex-col sm:flex-row items-start gap-5">
              <div className="flex items-center gap-3 shrink-0">
                <span className="w-11 h-11 rounded-xl bg-[#EAF2E9] text-[#245B45] grid place-items-center">
                  <s.icon size={20} />
                </span>
                <span className="text-xs font-extrabold text-[#245B45] bg-[#EAF2E9] px-2.5 py-1 rounded-full">
                  Step {s.num}
                </span>
              </div>
              <div>
                <h3 className="font-['Manrope'] font-bold text-lg text-[#173D30] mb-1">{s.title}</h3>
                <p className="text-sm text-[#5F6F66] leading-relaxed">{s.desc}</p>
              </div>
            </HoverCard>
          </StaggerItem>
        ))}
      </StaggerContainer>

      <div className="flex flex-wrap gap-4">
        <Link
          to="/student"
          className="inline-flex items-center gap-2 bg-[#245B45] hover:bg-[#173D30] text-white font-semibold px-6 py-3 rounded-xl text-sm transition"
        >
          Get Started <ArrowRight size={16} />
        </Link>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 bg-white border border-[#DCE6DE] hover:bg-[#EAF2E9] text-[#173D30] font-semibold px-6 py-3 rounded-xl text-sm transition"
        >
          Mess Admin Login
        </Link>
      </div>
    </main>
  );
}
