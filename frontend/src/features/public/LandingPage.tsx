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
    <main className="bg-[#FAF9F5] text-[#26352D] overflow-hidden">

      {/* HERO SECTION */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-20 lg:pb-24">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* LEFT CONTENT */}
          <motion.div
            initial={reduced ? undefined : { opacity: 0, y: 18 }}
            animate={reduced ? undefined : { opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              ease: [0.22, 1, 0.36, 1]
            }}
            className="lg:col-span-6 space-y-6"
          >

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAF2E9] text-[#245B45] text-xs font-bold tracking-wide border border-[#cde2d2]">
              <Leaf size={14} />
              JK Lakshmipat University · Smart Campus Dining
            </div>

            <h1 className="font-['Manrope'] font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-[#173D30] leading-[1.07]">
              Better Food.
              <br />
              <span className="text-[#245B45]">
                Smarter Decisions.
              </span>
              <br />
              Less Waste.
            </h1>

            <p className="text-base sm:text-lg text-[#55665C] leading-relaxed max-w-xl">
              A smarter campus dining experience that connects student
              feedback, menu planning and food-waste insights in one
              simple ecosystem.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">

              <Link
                to="/student"
                className="inline-flex items-center gap-2 bg-[#245B45] hover:bg-[#173D30] text-white font-semibold px-6 py-3.5 rounded-xl shadow-[0_10px_25px_rgba(36,91,69,0.22)] hover:-translate-y-0.5 transition-all"
              >
                Get Started
                <ArrowRight size={17} />
              </Link>

              <a
                href="#features"
                className="inline-flex items-center gap-2 bg-white hover:bg-[#EAF2E9] text-[#173D30] font-semibold px-6 py-3.5 rounded-xl border border-[#DCE6DE] hover:-translate-y-0.5 transition-all"
              >
                Explore Features
              </a>

            </div>

            <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-[#5F6F66]">

              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-[#245B45]" />
                Student-first feedback
              </span>

              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-[#245B45]" />
                Clear menu insights
              </span>

              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-[#245B45]" />
                Admin-approved planning
              </span>

            </div>
          </motion.div>

          {/* RIGHT SIDE - PRODUCT DASHBOARD VISUAL */}
          <motion.div
            initial={reduced ? undefined : {
              opacity: 0,
              y: 22,
              scale: 0.97
            }}
            animate={reduced ? undefined : {
              opacity: 1,
              y: 0,
              scale: 1
            }}
            transition={{
              duration: 0.65,
              delay: 0.12,
              ease: [0.22, 1, 0.36, 1]
            }}
            className="lg:col-span-6 relative"
          >

            <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-[#DCEBDD] via-[#F4F3E9] to-[#E6EEE7] blur-2xl opacity-80" />

            <div className="relative rounded-[1.8rem] border border-[#DCE6DE] bg-white p-3 shadow-[0_28px_80px_rgba(23,61,48,0.14)]">

              <div className="rounded-[1.25rem] bg-[#F7F9F5] p-4 sm:p-5">

                {/* Dashboard Header */}
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E3EAE2]">

                  <div className="flex items-center gap-2.5">

                    <div className="w-9 h-9 rounded-xl bg-[#245B45] text-white grid place-items-center">
                      <Leaf size={18} />
                    </div>

                    <div>
                      <p className="font-['Manrope'] text-sm font-extrabold text-[#173D30]">
                        NourishNet
                      </p>

                      <p className="text-[10px] text-[#78867C]">
                        CAMPUS DINING OVERVIEW
                      </p>
                    </div>

                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F2E8] px-2.5 py-1.5 text-[10px] font-bold text-[#245B45]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3D9A62]" />
                    LIVE PREVIEW
                  </span>

                </div>

                {/* Dashboard Stats */}
                <div className="grid grid-cols-2 gap-3 mt-4">

                  <div className="rounded-2xl bg-white border border-[#E6ECE5] p-3.5">

                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-[#7A887D]">
                        STUDENT PULSE
                      </span>

                      <MessageSquareHeart size={15} className="text-[#56866A]" />
                    </div>

                    <div className="flex items-end gap-1.5 mt-2">
                      <span className="font-['Manrope'] text-2xl font-extrabold text-[#173D30]">
                        4.6
                      </span>

                      <span className="text-[10px] text-[#718075] mb-1">
                        / 5 rating
                      </span>
                    </div>

                    <div className="flex gap-1 mt-2">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span
                          key={n}
                          className={`h-1.5 flex-1 rounded-full ${
                            n < 5
                              ? "bg-[#6EA47B]"
                              : "bg-[#DDE7DD]"
                          }`}
                        />
                      ))}
                    </div>

                  </div>

                  <div className="rounded-2xl bg-white border border-[#E6ECE5] p-3.5">

                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-[#7A887D]">
                        MENU PLANNING
                      </span>

                      <CalendarDays size={15} className="text-[#56866A]" />
                    </div>

                    <p className="font-['Manrope'] text-lg font-extrabold text-[#173D30] mt-2">
                      Today
                    </p>

                    <p className="text-[10px] text-[#718075] mt-0.5">
                      Meals & student preferences
                    </p>

                    <div className="mt-2 inline-flex rounded-full bg-[#F1F5E9] px-2 py-1 text-[9px] font-bold text-[#64804A]">
                      PLAN AT A GLANCE
                    </div>

                  </div>

                </div>

                {/* Analytics Chart */}
                <div className="rounded-2xl bg-white border border-[#E6ECE5] p-4 mt-3">

                  <div className="flex items-center justify-between gap-3">

                    <div>
                      <p className="text-[10px] font-bold tracking-wide text-[#7A887D]">
                        WEEKLY DINING SIGNALS
                      </p>

                      <p className="font-['Manrope'] text-sm font-extrabold text-[#173D30] mt-1">
                        Small insights. Better planning.
                      </p>
                    </div>

                    <div className="w-9 h-9 rounded-xl bg-[#EAF2E9] text-[#245B45] grid place-items-center">
                      <BarChart3 size={18} />
                    </div>

                  </div>

                  <div className="h-24 flex items-end gap-2 mt-4 px-1">

                    {[42, 62, 50, 78, 58, 88, 70].map((height, index) => (
                      <motion.div
                        key={index}
                        initial={reduced ? false : { height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{
                          duration: 0.65,
                          delay: 0.35 + index * 0.07
                        }}
                        className={`flex-1 rounded-t-md ${
                          index === 5
                            ? "bg-[#245B45]"
                            : "bg-[#B9D2BC]"
                        }`}
                      />
                    ))}

                  </div>

                  <div className="flex justify-between text-[9px] text-[#879389] mt-2">
                    <span>MON</span>
                    <span>TUE</span>
                    <span>WED</span>
                    <span>THU</span>
                    <span>FRI</span>
                    <span>SAT</span>
                    <span>SUN</span>
                  </div>

                </div>

                {/* Recommendation Card */}
                <div className="rounded-2xl bg-[#173D30] text-white p-4 mt-3 flex items-center justify-between gap-3">

                  <div className="flex items-center gap-3">

                    <div className="w-9 h-9 rounded-xl bg-white/10 grid place-items-center text-[#BDE0C4]">
                      <Sparkles size={18} />
                    </div>

                    <div>
                      <p className="text-xs font-bold">
                        Smart menu insights
                      </p>

                      <p className="text-[10px] text-[#CBE3D2] mt-0.5">
                        Recommendations for admin review
                      </p>
                    </div>

                  </div>

                  <ArrowRight size={17} className="text-[#BDE0C4] shrink-0" />

                </div>

              </div>
            </div>

            {/* Floating Approval Card */}
            <motion.div
              animate={reduced ? undefined : { y: [0, -7, 0] }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="hidden sm:flex absolute -top-5 -right-4 items-center gap-2.5 bg-white border border-[#E2EAE3] rounded-2xl px-3.5 py-3 shadow-lg"
            >

              <span className="w-8 h-8 rounded-xl bg-[#EAF2E9] text-[#245B45] grid place-items-center">
                <CheckCircle2 size={17} />
              </span>

              <div>
                <p className="text-[11px] font-bold text-[#173D30]">
                  Human-approved
                </p>

                <p className="text-[10px] text-[#718075]">
                  Admin stays in control
                </p>
              </div>

            </motion.div>

          </motion.div>

        </div>

        {/* MOVING CAPABILITY TICKER */}
        <div className="mt-16 border-y border-[#DCE6DE] py-4 overflow-hidden">

          <motion.div
            className="flex w-max items-center gap-8"
            animate={reduced ? undefined : { x: ["0%", "-50%"] }}
            transition={{
              duration: 24,
              repeat: Infinity,
              ease: "linear"
            }}
          >

            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="flex items-center gap-8 pr-8"
              >

                {[
                  "STUDENT VOICE",
                  "SMART MENU PLANNING",
                  "FOOD WASTE INSIGHTS",
                  "CAMPUS WELLNESS",
                  "BETTER RESOURCE USE"
                ].map((label) => (

                  <span
                    key={`${copy}-${label}`}
                    className="inline-flex items-center gap-8 whitespace-nowrap text-[10px] sm:text-xs font-extrabold tracking-[0.18em] text-[#6D8272]"
                  >
                    {label}
                    <span className="w-1.5 h-1.5 rounded-full bg-[#78A783]" />
                  </span>

                ))}

              </div>
            ))}

          </motion.div>

        </div>

      </section>

      {/* STUDENT PORTAL PREVIEW */}
      <section className="border-t border-[#E2EAE3] bg-white py-20">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

            <RevealOnScroll className="lg:col-span-5 space-y-5">

              <p className="text-xs font-bold uppercase tracking-widest text-[#245B45]">
                STUDENT PORTAL PREVIEW
              </p>

              <h2 className="font-['Manrope'] font-extrabold text-3xl sm:text-4xl text-[#173D30] tracking-tight">
                Effortless dining insights in seconds.
              </h2>

              <p className="text-sm sm:text-base text-[#5F6F66] leading-relaxed">
                Students open NourishNet directly—no accounts, no passwords,
                no personal data. Everything needed for daily dining is one
                tap away.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">

                {[
                  { icon: Utensils, label: "View today's menu" },
                  { icon: CalendarDays, label: "Explore weekly meals" },
                  { icon: Star, label: "Rate individual dishes" },
                  { icon: MessageSquareHeart, label: "Submit anonymous feedback" }
                ].map(item => (

                  <div
                    key={item.label}
                    className="flex items-center gap-2.5 bg-[#FAF9F5] border border-[#E2EAE3] rounded-xl px-3.5 py-2.5"
                  >

                    <span className="w-8 h-8 rounded-lg bg-[#EAF2E9] text-[#245B45] grid place-items-center shrink-0">
                      <item.icon size={15} />
                    </span>

                    <span className="text-xs font-semibold text-[#173D30]">
                      {item.label}
                    </span>

                  </div>

                ))}

              </div>

              <div className="pt-2">

                <Link
                  to="/student"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#245B45] hover:text-[#173D30] transition"
                >
                  Open Live Student Portal
                  <ArrowRight size={16} />
                </Link>

              </div>

            </RevealOnScroll>

            {/* INTERACTIVE MENU PREVIEW */}
            <RevealOnScroll delay={0.1} className="lg:col-span-7">

              <div className="rounded-3xl border border-[#DCE6DE] bg-[#FAF9F5] p-5 sm:p-6 shadow-[0_20px_50px_rgba(23,61,48,0.07)]">

                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2EAE3]">

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#245B45]">
                      INTERACTIVE MENU PREVIEW
                    </span>

                    <h3 className="font-['Manrope'] font-bold text-lg text-[#173D30]">
                      Today’s Campus Service
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-1.5">

                    {Object.keys(previewMeals).map(tab => (

                      <button
                        key={tab}
                        type="button"
                        onClick={() => setPreviewTab(tab)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                          previewTab === tab
                            ? "bg-[#245B45] text-white shadow-xs"
                            : "bg-white text-[#5F6F66] border border-[#E2EAE3] hover:bg-[#EAF2E9]"
                        }`}
                      >
                        {tab}
                      </button>

                    ))}

                  </div>

                </div>

                <div className="mt-4 space-y-3">

                  {previewMeals[previewTab].map(dish => (

                    <div
                      key={dish.name}
                      className="bg-white border border-[#E2EAE3] rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3"
                    >

                      <div>
                        <p className="font-['Manrope'] font-bold text-sm text-[#173D30]">
                          {dish.name}
                        </p>

                        <span className="inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#EAF2E9] text-[#245B45]">
                          {dish.tag}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">

                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#9A5B00] bg-[#FFF8EB] border border-[#F5DFA8] px-2.5 py-1 rounded-full">
                          <Star size={11} fill="#F59E0B" color="#F59E0B" />
                          {dish.rating}
                        </span>

                        <Link
                          to="/student/feedback"
                          className="text-xs font-bold text-[#245B45] hover:underline whitespace-nowrap"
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

      {/* FEATURES SECTION */}
      <section
        id="features"
        className="border-t border-[#E2EAE3] bg-[#FAF9F5] py-20"
      >

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <RevealOnScroll className="text-center max-w-2xl mx-auto mb-14">

            <p className="text-xs font-bold uppercase tracking-widest text-[#245B45] mb-2">
              PLATFORM CAPABILITIES
            </p>

            <h2 className="font-['Manrope'] font-extrabold text-3xl sm:text-4xl text-[#173D30] tracking-tight">
              Four intelligence pillars working together.
            </h2>

            <p className="text-sm sm:text-base text-[#5F6F66] mt-3">
              Purpose-built for campus dining teams and students—turning
              everyday meal signals into practical improvements.
            </p>

          </RevealOnScroll>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

            {features.map((f, idx) => (

              <StaggerItem key={f.title}>

                <HoverCard className="h-full rounded-2xl border border-[#E2EAE3] bg-white hover:shadow-[0_16px_38px_rgba(23,61,48,0.08)] transition-shadow p-6 flex flex-col justify-between">

                  <div>

                    <div className="flex items-center justify-between mb-5">

                      <span className="w-11 h-11 rounded-xl bg-[#EAF2E9] text-[#245B45] grid place-items-center">
                        <f.icon size={21} />
                      </span>

                      <span className="text-[10px] font-extrabold tracking-wider text-[#7B857D]">
                        0{idx + 1} · {f.tag}
                      </span>

                    </div>

                    <h3 className="font-['Manrope'] font-bold text-lg text-[#173D30] mb-2">
                      {f.title}
                    </h3>

                    <p className="text-sm text-[#5F6F66] leading-relaxed">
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
      <section
        id="how-it-works"
        className="border-t border-[#E2EAE3] bg-white py-20"
      >

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <RevealOnScroll className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">

            <div>

              <p className="text-xs font-bold uppercase tracking-widest text-[#245B45] mb-2">
                HOW IT WORKS
              </p>

              <h2 className="font-['Manrope'] font-extrabold text-3xl sm:text-4xl text-[#173D30] tracking-tight">
                From student voice to smarter menu planning.
              </h2>

            </div>

            <Link
              to="/how-it-works"
              className="text-sm font-semibold text-[#245B45] hover:underline inline-flex items-center gap-1"
            >
              Read detailed workflow
              <ArrowRight size={15} />
            </Link>

          </RevealOnScroll>

          <StaggerContainer
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4"
            staggerDelay={0.06}
          >

            {workflowSteps.map((s, idx) => (

              <StaggerItem key={s.step}>

                <HoverCard className="h-full relative bg-[#FAF9F5] border border-[#E2EAE3] rounded-2xl p-5 flex flex-col justify-between">

                  <div>

                    <div className="flex items-center justify-between mb-3">

                      <span className="w-9 h-9 rounded-xl bg-[#EAF2E9] text-[#245B45] grid place-items-center">
                        <s.icon size={17} />
                      </span>

                      {idx < workflowSteps.length - 1 && (
                        <ArrowRight
                          size={15}
                          className="hidden lg:block text-[#759B7C]"
                        />
                      )}

                    </div>

                    <span className="text-[10px] font-extrabold text-[#245B45] tracking-wider uppercase">
                      Step {s.step}
                    </span>

                    <h3 className="font-['Manrope'] font-bold text-sm text-[#173D30] mt-1 mb-1.5">
                      {s.title}
                    </h3>

                    <p className="text-xs text-[#5F6F66] leading-relaxed">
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
      <section className="border-t border-[#E2EAE3] bg-[#FAF9F5] py-20">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <RevealOnScroll className="rounded-3xl bg-[#173D30] text-white p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center shadow-[0_24px_60px_rgba(23,61,48,0.16)]">

            <div className="lg:col-span-7 space-y-4">

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#CBE3D2] text-xs font-semibold">
                <Recycle size={14} />
                Sustainability & Waste Reduction
              </div>

              <h2 className="font-['Manrope'] font-extrabold text-3xl sm:text-4xl leading-tight">
                Reduce over-preparation before it reaches the bin.
              </h2>

              <p className="text-sm sm:text-base text-[#CBE3D2] leading-relaxed">
                When a dish receives low satisfaction ratings or consistently
                leaves surplus after service, NourishNet surfaces both signals
                together—helping mess administrators adjust batch quantities,
                refine recipes, or rotate in student favorites without guesswork.
              </p>

              <div className="pt-2 flex flex-wrap gap-3">

                <Link
                  to="/student"
                  className="inline-flex items-center gap-2 bg-white text-[#173D30] hover:bg-[#EAF2E9] font-semibold px-5 py-3 rounded-xl text-sm transition"
                >
                  Get Started
                  <ArrowRight size={16} />
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 bg-[#245B45] hover:bg-[#2d6f55] text-white font-semibold px-5 py-3 rounded-xl text-sm border border-white/15 transition"
                >
                  <ShieldCheck size={16} />
                  Mess Admin Login
                </Link>

              </div>

            </div>

            {/* SUSTAINABILITY CARDS */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div className="rounded-2xl bg-white/10 border border-white/10 p-5">

                <Utensils size={20} className="text-[#9FD8B2] mb-2" />

                <h4 className="font-bold text-sm">
                  Prepared vs Consumed
                </h4>

                <p className="text-xs text-[#CBE3D2] mt-1">
                  Separate tracking for remaining post-service food and
                  discarded waste.
                </p>

              </div>

              <div className="rounded-2xl bg-white/10 border border-white/10 p-5">

                <CloudSun size={20} className="text-[#9FD8B2] mb-2" />

                <h4 className="font-bold text-sm">
                  Weather-Aligned Prep
                </h4>

                <p className="text-xs text-[#CBE3D2] mt-1">
                  7-day Jaipur forecast signals lighter cooling meals
                  for admin planning.
                </p>

              </div>

              <div className="rounded-2xl bg-white/10 border border-white/10 p-5 sm:col-span-2">

                <ShieldCheck size={20} className="text-[#9FD8B2] mb-2" />

                <h4 className="font-bold text-sm">
                  Administrator Always in Control
                </h4>

                <p className="text-xs text-[#CBE3D2] mt-1">
                  AI recommends with transparent data evidence; the mess
                  team approves every published change.
                </p>

              </div>

            </div>

          </RevealOnScroll>

        </div>

      </section>

    </main>
  );
}