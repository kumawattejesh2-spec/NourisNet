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
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
      <RevealOnScroll className="space-y-3">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#16865A]">
          SYSTEM ARCHITECTURE
        </p>
        <h1 className="font-display font-bold text-3xl sm:text-5xl text-[#101713] tracking-tight">
          How NourishNet Works
        </h1>
        <p className="text-base text-[#46544C] max-w-2xl leading-relaxed">
          A closed-loop feedback and decision workflow designed around student privacy and administrator control.
        </p>
      </RevealOnScroll>

      <StaggerContainer className="space-y-4">
        {steps.map((s) => (
          <StaggerItem key={s.num}>
            <HoverCard className="bg-white border border-[#DFE5DE] rounded-2xl p-6 flex flex-col sm:flex-row items-start gap-5 hover:border-[#CBD6CC] transition-colors">
              <div className="flex items-center gap-3 shrink-0">
                <span className="w-10 h-10 rounded-xl bg-[#ECEFE9] text-[#123B2A] grid place-items-center">
                  <s.icon size={19} />
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#16865A] bg-[#B8E6C8]/30 px-2.5 py-1 rounded-full">
                  Step {s.num}
                </span>
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-[#101713] mb-1">{s.title}</h3>
                <p className="text-sm text-[#46544C] leading-relaxed">{s.desc}</p>
              </div>
            </HoverCard>
          </StaggerItem>
        ))}
      </StaggerContainer>

      <div className="flex flex-wrap gap-3.5 pt-2">
        <Link
          to="/student"
          className="inline-flex items-center gap-2 bg-[#123B2A] hover:bg-[#16865A] text-white font-semibold px-6 py-3 rounded-full text-sm transition"
        >
          Get Started <ArrowRight size={15} />
        </Link>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 bg-white border border-[#DFE5DE] hover:bg-[#ECEFE9] text-[#101713] font-semibold px-6 py-3 rounded-full text-sm transition"
        >
          Mess Admin Login
        </Link>
      </div>
    </main>
  );
}
