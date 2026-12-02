import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  MessageSquareHeart,
  CloudSun,
  Trash2,
  ShieldCheck,
  Leaf,
  CheckCircle2,
  BarChart3,
  Utensils,
  Recycle,
  Star,
  CalendarDays,
  Database,
  BrainCircuit,
  ClipboardCheck
} from "lucide-react";
import {
  RevealOnScroll,
  StaggerContainer,
  StaggerItem,
  HoverCard
} from "../../components/motion/MotionPrimitives";

const features = [
  {
    icon: Sparkles,
    tag: "MENU AI",
    title: "Smart Menu Recommendations",
    text: "Combines student ratings, weather intelligence, stock availability, and leftover history to suggest balanced daily menus—always approved by administrators."
  },
  {
    icon: MessageSquareHeart,
    tag: "ANONYMOUS PULSE",
    title: "Student Feedback Intelligence",
    text: "Students rate individual dishes and overall meals without creating accounts, surfacing honest taste, freshness, portion, oil, and spice signals."
  },
  {
    icon: CloudSun,
    tag: "ADMIN INTELLIGENCE",
    title: "Weather Intelligence",
    text: "Connects live 7-day Jaipur forecasts with admin meal planning so hot days favor hydrating sides and rainy days highlight warm comfort options."
  },
  {
    icon: Trash2,
    tag: "WASTE ANALYTICS",
    title: "Food Waste Management",
    text: "Tracks prepared, consumed, remaining, and discarded quantities per dish and meal to spotlight over-preparation and guide smarter batch sizing."
  }
];

const workflowSteps = [
  {
    step: "01",
    icon: MessageSquareHeart,
    title: "Student Feedback",
    detail: "Anonymous dish ratings & meal observations"
  },
  {
    step: "02",
    icon: Database,
    title: "Data Collection",
    detail: "Menus, ratings, Jaipur weather & waste logs"
  },
  {
    step: "03",
    icon: BrainCircuit,
    title: "AI Analysis",
    detail: "Patterns, complaints & wastage drivers detected"
  },
  {
    step: "04",
    icon: Sparkles,
    title: "Smart Suggestions",
    detail: "Explainable menu & portion recommendations"
  },
  {
    step: "05",
    icon: ClipboardCheck,
    title: "Admin Approval",
    detail: "Mess administrator reviews, edits & approves"
  },
  {
    step: "06",
    icon: Utensils,
    title: "Improved Menu Planning",
    detail: "Published schedule updates live for students"
  }
];

const previewMeals: Record<
  string,
  Array<{ name: string; tag: string; rating: string }>
> = {
  Breakfast: [
    { name: "Masala Poha & Sev", tag: "Vegetarian", rating: "4.6" },
    { name: "Sprouts Chaat Bowl", tag: "High Protein", rating: "4.4" },
    { name: "Adrak Chai & Milk", tag: "Beverage", rating: "4.8" }
  ],
  Lunch: [
    { name: "Dal Tadka & Jeera Rice", tag: "Vegetarian", rating: "4.5" },
    { name: "Paneer Butter Masala", tag: "Main Course", rating: "4.7" },
    { name: "Cucumber Mint Raita", tag: "Cooling Side", rating: "4.3" }
  ],
  "Evening Snacks": [
    { name: "Samosa with Mint Chutney", tag: "Freshly Fried", rating: "4.6" },
    { name: "Roasted Makhana Mix", tag: "Light Snack", rating: "4.2" }
  ],
  Dinner: [
    { name: "Mix Veg Sabzi & Phulka", tag: "Balanced", rating: "4.3" },
    { name: "Moong Dal Khichdi", tag: "Light Comfort", rating: "4.5" }
  ]
};

export function LandingPage() {
  const [previewTab, setPreviewTab] = useState<string>("Lunch");
  const reduced = useReducedMotion();

  return (
    <main className="bg-[#F7F8F3] text-[#101713] overflow-hidden">
      {/* CINEMATIC HERO SECTION */}
      <section className="relative bg-[#101713] text-[#F7F8F3] overflow-hidden border-b border-white/10">
        {/* Subtle Architectural Grid */}
        <div className="absolute inset-0 nn-grid-bg opacity-60 pointer-events-none" />

        {/* Slowly Moving Ambient Gradient Orbs */}
        <motion.div
          aria-hidden="true"
          animate={
            reduced
              ? undefined
              : {
                  x: [0, 36, -18, 0],
                  y: [0, -24, 18, 0],
                  scale: [1, 1.06, 0.96, 1]
                }
          }
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-36 -left-24 w-[520px] h-[520px] rounded-full blur-[120px] opacity-35"
          style={{ background: "radial-gradient(circle, #16865A 0%, transparent 70%)" }}
        />
        <motion.div
          aria-hidden="true"
          animate={
            reduced
              ? undefined
              : {
                  x: [0, -28, 22, 0],
                  y: [0, 24, -14, 0],
                  scale: [1, 0.95, 1.05, 1]
                }
          }
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-40 right-0 w-[560px] h-[560px] rounded-full blur-[130px] opacity-25"
          style={{ background: "radial-gradient(circle, #D6B36A 0%, #123B2A 45%, transparent 75%)" }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-24 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* LEFT EDITORIAL CONTENT */}
            <motion.div
              initial={reduced ? undefined : { opacity: 0, y: 18 }}
              animate={reduced ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-7"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] text-[#B8E6C8] text-xs font-medium tracking-wide border border-white/10 backdrop-blur-md">
                <Leaf size={13} className="text-[#16865A]" />
                JK Lakshmipat University · Smart Campus Dining
              </div>

              <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[62px] tracking-[-0.035em] text-[#F7F8F3] leading-[1.04]">
                Better Food.
                <br />
                <span className="text-[#B8E6C8]">Smarter Decisions.</span>
                <br />
                Less Waste.
              </h1>

              <p className="text-base sm:text-lg text-[#A8B8AE] leading-relaxed max-w-xl font-normal">
                A smarter campus dining experience that connects student
                feedback, menu planning and food-waste insights in one
                simple ecosystem.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/student"
                  className="inline-flex items-center gap-2 bg-[#16865A] hover:bg-[#1a9b68] text-white font-semibold text-sm px-6 py-3.5 rounded-full shadow-[0_12px_32px_rgba(22,134,90,0.3)] hover:-translate-y-0.5 transition-all"
                >
                  Get Started
                  <ArrowRight size={16} />
                </Link>

                <a
                  href="#features"
                  className="inline-flex items-center gap-2 bg-white/[0.06] hover:bg-white/[0.12] text-[#F7F8F3] font-medium text-sm px-6 py-3.5 rounded-full border border-white/15 hover:-translate-y-0.5 transition-all backdrop-blur-sm"
                >
                  Explore Features
                </a>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-[#95A79C]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[#B8E6C8]" />
                  Student-first feedback
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[#B8E6C8]" />
                  Clear menu insights
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[#B8E6C8]" />
                  Admin-approved planning
                </span>
              </div>
            </motion.div>

            {/* RIGHT SIDE — ABSTRACT CONNECTED DINING ECOSYSTEM VISUAL */}
            <motion.div
              initial={reduced ? undefined : { opacity: 0, y: 24, scale: 0.98 }}
              animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="relative rounded-3xl border border-white/12 bg-white/[0.04] backdrop-blur-xl p-3 sm:p-4 shadow-[0_32px_90px_rgba(0,0,0,0.45)]">
                <div className="rounded-2xl bg-[#141E18] border border-white/10 p-5 sm:p-6 space-y-4">
                  {/* Top Bar */}
                  <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#123B2A] border border-[#16865A]/40 text-[#B8E6C8] grid place-items-center">
                        <Leaf size={17} />
                      </div>
                      <div>
                        <p className="font-display text-sm font-bold text-white">NourishNet</p>
                        <p className="font-mono text-[10px] tracking-[0.14em] text-[#7D9185]">
                          CAMPUS DINING OVERVIEW
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16865A]/20 border border-[#16865A]/40 px-3 py-1 font-mono text-[10px] font-semibold text-[#B8E6C8]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B8E6C8] animate-pulse" />
                      LIVE PREVIEW
                    </span>
                  </div>

                  {/* Two Core Metric Panels */}
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-semibold tracking-wider text-[#8FA296]">
                          STUDENT PULSE
                        </span>
                        <MessageSquareHeart size={15} className="text-[#B8E6C8]" />
                      </div>

                      <div className="flex items-end gap-1.5 mt-2.5">
                        <span className="font-display text-3xl font-bold text-white tabular-nums">
                          4.6
                        </span>
                        <span className="text-xs text-[#8FA296] mb-1">/ 5 rating</span>
                      </div>

                      <div className="flex gap-1.5 mt-3">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <span
                            key={n}
                            className={`h-1.5 flex-1 rounded-full ${
                              n < 5 ? "bg-[#16865A]" : "bg-white/15"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-semibold tracking-wider text-[#8FA296]">
                          MENU PLANNING
                        </span>
                        <CalendarDays size={15} className="text-[#D6B36A]" />
                      </div>

                      <p className="font-display text-xl font-bold text-white mt-2.5">
                        Today
                      </p>
                      <p className="text-[11px] text-[#8FA296] mt-0.5">
                        Meals & student preferences
                      </p>

                      <div className="mt-3 inline-flex rounded-full bg-[#D6B36A]/15 border border-[#D6B36A]/30 px-2.5 py-0.5 font-mono text-[9px] font-semibold text-[#D6B36A]">
                        PLAN AT A GLANCE
                      </div>
                    </div>
                  </div>

                  {/* Weekly Dining Signals Chart */}
                  <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-[10px] font-semibold tracking-[0.12em] text-[#8FA296]">
                          WEEKLY DINING SIGNALS
                        </p>
                        <p className="font-display text-sm font-semibold text-white mt-1">
                          Small insights. Better planning.
                        </p>
                      </div>
                      <div className="w-8 h-8 rounded-xl bg-[#123B2A] border border-white/10 text-[#B8E6C8] grid place-items-center">
                        <BarChart3 size={16} />
                      </div>
                    </div>

                    <div className="h-24 flex items-end gap-2 mt-4 px-1">
                      {[42, 62, 50, 78, 58, 88, 70].map((height, index) => (
                        <motion.div
                          key={index}
                          initial={reduced ? false : { height: 0 }}
                          animate={{ height: `${height}%` }}
                          transition={{
                            duration: 0.7,
                            delay: 0.35 + index * 0.06,
                            ease: [0.22, 1, 0.36, 1]
                          }}
                          className={`flex-1 rounded-t-md ${
                            index === 5
                              ? "bg-gradient-to-t from-[#16865A] to-[#B8E6C8]"
                              : "bg-white/15 hover:bg-white/25 transition-colors"
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex justify-between font-mono text-[9px] text-[#6E8075] mt-2">
                      <span>MON</span>
                      <span>TUE</span>
                      <span>WED</span>
                      <span>THU</span>
                      <span>FRI</span>
                      <span className="text-[#B8E6C8]">SAT</span>
                      <span>SUN</span>
                    </div>
                  </div>

                  {/* Smart Menu Insights Strip */}
                  <div className="rounded-2xl bg-[#123B2A] border border-[#16865A]/40 p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-white/10 grid place-items-center text-[#D6B36A]">
                        <Sparkles size={17} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white">Smart menu insights</p>
                        <p className="text-[11px] text-[#B8E6C8]/80 mt-0.5">
                          Recommendations for admin review
                        </p>
                      </div>
                    </div>
                    <ArrowRight size={16} className="text-[#B8E6C8] shrink-0" />
                  </div>
                </div>
              </div>

              {/* Floating Human-Approved Badge */}
              <motion.div
                animate={reduced ? undefined : { y: [0, -6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="hidden sm:flex absolute -top-4 -right-3 items-center gap-2.5 bg-[#F7F8F3] text-[#101713] border border-[#DFE5DE] rounded-2xl px-3.5 py-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.3)]"
              >
                <span className="w-7 h-7 rounded-xl bg-[#123B2A] text-[#B8E6C8] grid place-items-center">
                  <CheckCircle2 size={15} />
                </span>
                <div>
                  <p className="text-[11px] font-bold text-[#101713] leading-tight">Human-approved</p>
                  <p className="text-[10px] text-[#6C7B72]">Admin stays in control</p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* CAPABILITY TICKER */}
        <div className="relative z-10 border-t border-white/10 bg-black/25 py-3.5 overflow-hidden">
          <motion.div
            className="flex w-max items-center gap-10"
            animate={reduced ? undefined : { x: ["0%", "-50%"] }}
            transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          >
            {[0, 1].map((copy) => (
              <div key={copy} className="flex items-center gap-10 pr-10">
                {[
                  "STUDENT VOICE",
                  "SMART MENU PLANNING",
                  "FOOD WASTE INSIGHTS",
                  "CAMPUS WELLNESS",
                  "BETTER RESOURCE USE"
                ].map((label) => (
                  <span
                    key={`${copy}-${label}`}
                    className="inline-flex items-center gap-10 whitespace-nowrap font-mono text-[11px] font-medium tracking-[0.2em] text-[#8FA296]"
                  >
                    {label}
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D6B36A]/80" />
                  </span>
                ))}
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* STUDENT PORTAL PREVIEW — EDITORIAL SPLIT */}
      <section className="py-24 bg-[#F7F8F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <RevealOnScroll className="lg:col-span-5 space-y-6">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#16865A]">
                STUDENT PORTAL PREVIEW
              </p>

              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#101713] tracking-tight leading-[1.12]">
                Effortless dining insights in seconds.
              </h2>

              <p className="text-base text-[#46544C] leading-relaxed">
                Students open NourishNet directly—no accounts, no passwords,
                no personal data. Everything needed for daily dining is one
                tap away.
              </p>

              <div className="divide-y divide-[#DFE5DE] border-y border-[#DFE5DE]">
                {[
                  { icon: Utensils, label: "View today's menu" },
                  { icon: CalendarDays, label: "Explore weekly meals" },
                  { icon: Star, label: "Rate individual dishes" },
                  { icon: MessageSquareHeart, label: "Submit anonymous feedback" }
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3.5 py-3.5">
                    <span className="w-8 h-8 rounded-lg bg-[#ECEFE9] text-[#123B2A] grid place-items-center shrink-0">
                      <item.icon size={15} />
                    </span>
                    <span className="text-sm font-medium text-[#101713]">{item.label}</span>
                  </div>
                ))}
              </div>

              <div className="pt-1">
                <Link
                  to="/student"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#123B2A] hover:text-[#16865A] transition-colors group"
                >
                  Open Live Student Portal
                  <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </RevealOnScroll>

            {/* INTERACTIVE MENU PREVIEW */}
            <RevealOnScroll delay={0.1} className="lg:col-span-7">
              <div className="rounded-3xl border border-[#DFE5DE] bg-white p-6 sm:p-8 shadow-[0_20px_50px_rgba(16,23,19,0.06)]">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#ECEFE9]">
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">
                      INTERACTIVE MENU PREVIEW
                    </span>
                    <h3 className="font-display font-bold text-xl text-[#101713] mt-0.5">
                      Today’s Campus Service
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-1.5 bg-[#F7F8F3] p-1 rounded-full border border-[#DFE5DE]">
                    {Object.keys(previewMeals).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setPreviewTab(tab)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                          previewTab === tab
                            ? "bg-[#123B2A] text-white shadow-sm"
                            : "text-[#46544C] hover:text-[#101713]"
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 divide-y divide-[#ECEFE9]">
                  {previewMeals[previewTab].map((dish) => (
                    <div
                      key={dish.name}
                      className="py-4 first:pt-2 last:pb-1 flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="font-display font-semibold text-base text-[#101713]">
                          {dish.name}
                        </p>
                        <span className="inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#ECEFE9] text-[#123B2A]">
                          {dish.tag}
                        </span>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A5D21] bg-[#D6B36A]/15 border border-[#D6B36A]/35 px-2.5 py-1 rounded-full tabular-nums">
                          <Star size={11} fill="#D6B36A" color="#D6B36A" />
                          {dish.rating}
                        </span>

                        <Link
                          to="/student/feedback"
                          className="text-xs font-semibold text-[#16865A] hover:text-[#123B2A] hover:underline whitespace-nowrap"
                        >
                          Rate →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION — EDITORIAL BENTO */}
      <section id="features" className="border-t border-[#DFE5DE] bg-[#ECEFE9]/55 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="max-w-2xl mb-14 space-y-3">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#16865A]">
              PLATFORM CAPABILITIES
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#101713] tracking-tight">
              Four intelligence pillars working together.
            </h2>
            <p className="text-base text-[#46544C] leading-relaxed">
              Purpose-built for campus dining teams and students—turning
              everyday meal signals into practical improvements.
            </p>
          </RevealOnScroll>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f, idx) => (
              <StaggerItem key={f.title}>
                <HoverCard className="h-full rounded-2xl border border-[#DFE5DE] bg-white hover:border-[#CBD6CC] hover:shadow-[0_16px_40px_rgba(16,23,19,0.06)] transition-all p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="w-10 h-10 rounded-xl bg-[#ECEFE9] text-[#123B2A] grid place-items-center">
                        <f.icon size={19} />
                      </span>
                      <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#6C7B72]">
                        0{idx + 1} · {f.tag}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-lg text-[#101713] mb-2.5">
                      {f.title}
                    </h3>

                    <p className="text-sm text-[#46544C] leading-relaxed">
                      {f.text}
                    </p>
                  </div>
                </HoverCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="border-t border-[#DFE5DE] bg-[#F7F8F3] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="space-y-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#16865A]">
                HOW IT WORKS
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#101713] tracking-tight">
                From student voice to smarter menu planning.
              </h2>
            </div>

            <Link
              to="/how-it-works"
              className="text-sm font-semibold text-[#123B2A] hover:text-[#16865A] inline-flex items-center gap-1.5 transition-colors"
            >
              Read detailed workflow
              <ArrowRight size={15} />
            </Link>
          </RevealOnScroll>

          <StaggerContainer
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4"
            staggerDelay={0.05}
          >
            {workflowSteps.map((s, idx) => (
              <StaggerItem key={s.step}>
                <HoverCard className="h-full relative bg-white border border-[#DFE5DE] rounded-2xl p-5 flex flex-col justify-between hover:border-[#CBD6CC] transition-colors">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="w-9 h-9 rounded-xl bg-[#ECEFE9] text-[#123B2A] grid place-items-center">
                        <s.icon size={16} />
                      </span>
                      {idx < workflowSteps.length - 1 && (
                        <ArrowRight size={14} className="hidden lg:block text-[#9FB0A5]" />
                      )}
                    </div>

                    <span className="font-mono text-[10px] font-semibold text-[#16865A] tracking-[0.14em] uppercase">
                      Step {s.step}
                    </span>

                    <h3 className="font-display font-bold text-sm text-[#101713] mt-1.5 mb-1.5">
                      {s.title}
                    </h3>

                    <p className="text-xs text-[#6C7B72] leading-relaxed">
                      {s.detail}
                    </p>
                  </div>
                </HoverCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* SUSTAINABILITY SECTION */}
      <section className="border-t border-[#DFE5DE] bg-[#F7F8F3] pb-24 pt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="relative overflow-hidden rounded-3xl bg-[#101713] text-[#F7F8F3] p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center border border-white/10 shadow-[0_24px_70px_rgba(16,23,19,0.18)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full blur-[110px] opacity-30"
              style={{ background: "radial-gradient(circle, #16865A 0%, transparent 70%)" }}
            />

            <div className="relative z-10 lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#B8E6C8] text-xs font-medium border border-white/10">
                <Recycle size={13} />
                Sustainability & Waste Reduction
              </div>

              <h2 className="font-display font-bold text-3xl sm:text-4xl leading-[1.12] tracking-tight">
                Reduce over-preparation before it reaches the bin.
              </h2>

              <p className="text-sm sm:text-base text-[#A8B8AE] leading-relaxed max-w-xl">
                When a dish receives low satisfaction ratings or consistently
                leaves surplus after service, NourishNet surfaces both signals
                together—helping mess administrators adjust batch quantities,
                refine recipes, or rotate in student favorites without guesswork.
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/student"
                  className="inline-flex items-center gap-2 bg-[#F7F8F3] text-[#101713] hover:bg-[#B8E6C8] font-semibold px-5 py-3 rounded-full text-sm transition-colors"
                >
                  Get Started
                  <ArrowRight size={15} />
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 bg-white/[0.08] hover:bg-white/[0.14] text-white font-semibold px-5 py-3 rounded-full text-sm border border-white/15 transition-colors"
                >
                  <ShieldCheck size={15} className="text-[#B8E6C8]" />
                  Mess Admin Login
                </Link>
              </div>
            </div>

            <div className="relative z-10 lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-5">
                <Utensils size={18} className="text-[#B8E6C8] mb-3" />
                <h4 className="font-display font-semibold text-sm text-white">Prepared vs Consumed</h4>
                <p className="text-xs text-[#9FB0A5] mt-1.5 leading-relaxed">
                  Separate tracking for remaining post-service food and discarded waste.
                </p>
              </div>

              <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-5">
                <CloudSun size={18} className="text-[#D6B36A] mb-3" />
                <h4 className="font-display font-semibold text-sm text-white">Weather-Aligned Prep</h4>
                <p className="text-xs text-[#9FB0A5] mt-1.5 leading-relaxed">
                  7-day Jaipur forecast signals lighter cooling meals for admin planning.
                </p>
              </div>

              <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-5 sm:col-span-2">
                <ShieldCheck size={18} className="text-[#B8E6C8] mb-3" />
                <h4 className="font-display font-semibold text-sm text-white">Administrator Always in Control</h4>
                <p className="text-xs text-[#9FB0A5] mt-1.5 leading-relaxed">
                  AI recommends with transparent data evidence; the mess team approves every published change.
                </p>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </main>
  );
}
