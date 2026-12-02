import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Utensils,
  CalendarDays,
  Star,
  Droplets,
  Apple,
  Scale,
  Sprout,
  ArrowRight,
  CheckCircle2,
  Shield,
  MessageSquareHeart,
  Sparkles,
  Megaphone,
  Clock
} from "lucide-react";
import { apiRequest } from "../../../../api/client";
import { useAuth } from "../../../../app/AuthContext";
import { MEAL_LABELS, MEAL_TIMINGS, MealType } from "../../../../constants/messMenu";
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
  HoverCard,
  NourishLoader
} from "../../../../components/motion/MotionPrimitives";

interface DishItem {
  dishId: string;
  dishName: string;
  category: string;
  isVegetarian?: boolean;
  dietaryTags?: string[];
  averageRating?: number | null;
  ratingCount?: number;
}

interface MealItem {
  id: string;
  mealType: MealType;
  timing?: string;
  dishes: DishItem[];
}

interface PublicFeedbackSummary {
  totalSubmissions: number;
  liveSubmissions: number;
  demoSubmissions: number;
  hasDemoData: boolean;
  averageRating: number | null;
}

const nutritionInsights = [
  {
    icon: Scale,
    title: "Balanced Meals",
    text: "Pair grains and rotis with dal, vegetables, and curd for steady energy across classes."
  },
  {
    icon: Droplets,
    title: "Stay Hydrated",
    text: "Drink water regularly between meals and choose hydrating sides like buttermilk or raita."
  },
  {
    icon: Sprout,
    title: "Seasonal Food Awareness",
    text: "Fresh seasonal vegetables and fruits offer natural variety and better everyday freshness."
  },
  {
    icon: Apple,
    title: "Mindful Portions",
    text: "Take moderate servings first and go for seconds if needed—better for comfort and less plate waste."
  }
];

export function StudentHomePage() {
  const { user } = useAuth();
  const [meals, setMeals] = useState<MealItem[]>([]);
  const [summary, setSummary] = useState<PublicFeedbackSummary | null>(null);
  const [announcements, setAnnouncements] = useState<Array<{ id: string; title: string; content: string; priority: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [sessionSubmissions, setSessionSubmissions] = useState<Array<{ dishName: string; rating: number; createdAt: string }>>([]);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("nourishnet-submitted-history");
      if (saved) setSessionSubmissions(JSON.parse(saved));
    } catch {
      // ignore
    }

    Promise.all([
      apiRequest<{ data: { meals: MealItem[] } }>("/public/menu/today").catch(() => ({ data: { meals: [] } })),
      apiRequest<{ data: PublicFeedbackSummary }>("/public/feedback/summary").catch(() => ({ data: null })),
      apiRequest<{ data: { announcements: any[] } }>("/announcements").catch(() => ({ data: { announcements: [] } }))
    ])
      .then(([mRes, sRes, aRes]) => {
        setMeals(mRes.data?.meals || []);
        if (sRes.data) setSummary(sRes.data);
        setAnnouncements(aRes.data?.announcements || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const currentHour = new Date().getHours();
  const nextMealType: MealType =
    currentHour < 9 ? "breakfast" : currentHour < 14 ? "lunch" : currentHour < 18 ? "snacks" : "dinner";

  const studentPrefs = (() => {
    try {
      const raw = localStorage.getItem("nourishnet.student.prefs");
      return raw ? JSON.parse(raw) : { isVegetarian: true, lessOily: true, healthyPreference: true, preferredDishIds: [] };
    } catch {
      return { isVegetarian: true, lessOily: true, healthyPreference: true, preferredDishIds: [] };
    }
  })();

  const smartPicks = meals
    .flatMap((m) => m.dishes.map((d) => ({ ...d, mealType: m.mealType })))
    .filter((d) => !studentPrefs.isVegetarian || d.isVegetarian !== false)
    .map((d) => {
      let score = 70;
      const reasons: string[] = [];
      if (studentPrefs.preferredDishIds?.includes(d.dishId)) {
        score += 18;
        reasons.push("matches your favourite dish list");
      }
      if (d.averageRating && d.averageRating >= 4) {
        score += 10;
        reasons.push(`highly rated (${d.averageRating.toFixed(1)}/5)`);
      }
      if (studentPrefs.healthyPreference && d.dietaryTags?.some((t) => t === "Healthy" || t === "High Protein" || t === "Low Oil")) {
        score += 8;
        reasons.push("fits your healthy meal preference");
      }
      if (reasons.length === 0) reasons.push("balanced dish in today's published menu");
      return { ...d, score: Math.min(99, score), reason: reasons.join(" & ") };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <PageTransition className="space-y-9">
      {/* Welcome Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#101713] text-[#F7F8F3] p-7 sm:p-10 border border-white/10 shadow-[0_24px_64px_rgba(16,23,19,0.16)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 w-80 h-80 rounded-full blur-[100px] opacity-35"
          style={{ background: "radial-gradient(circle, #16865A 0%, transparent 70%)" }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full bg-white/[0.08] border border-white/10 text-[#B8E6C8]">
              <Shield size={12} className="text-[#16865A]" />
              {user ? `${user.name} · ${user.hostel || "Student Portal"}` : "Student Portal · JK Lakshmipat University"}
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-white">
              {user ? `Welcome back, ${user.name.split(" ")[0]}` : "Welcome to Today’s Campus Mess"}
            </h1>
            <p className="text-sm sm:text-base text-[#A8B8AE]">
              {todayLabel} · Next up: <span className="font-semibold text-[#B8E6C8]">{MEAL_LABELS[nextMealType]}</span>{" "}
              <span className="font-mono text-xs text-[#8FA296]">({MEAL_TIMINGS[nextMealType]})</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/student/menu"
              className="inline-flex items-center gap-2 bg-[#F7F8F3] text-[#101713] hover:bg-[#B8E6C8] font-semibold text-sm px-5 py-3 rounded-full transition-colors"
            >
              <Utensils size={15} /> View Today’s Menu
            </Link>
            <Link
              to="/student/feedback"
              className="inline-flex items-center gap-2 bg-[#16865A] hover:bg-[#1a9b68] text-white font-semibold text-sm px-5 py-3 rounded-full transition-colors shadow-sm"
            >
              <Star size={15} /> Rate Today’s Food
            </Link>
          </div>
        </div>
      </section>

      {/* Bento Strip: Quick Flow + Anonymous Pulse */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#DFE5DE] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">
                HOW IT WORKS FOR YOU
              </p>
              <h2 className="font-display font-bold text-xl text-[#101713] mt-1">
                View Menu → Rate Food → Submit Feedback
              </h2>
              <p className="text-xs sm:text-sm text-[#46544C] mt-1">
                Every dish rating and comment helps the mess team improve taste, freshness, and portion planning.
              </p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-[#ECEFE9] text-[#123B2A] grid place-items-center shrink-0">
              <MessageSquareHeart size={19} />
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link
              to="/student/menu"
              className="rounded-xl bg-[#F7F8F3] hover:bg-[#ECEFE9] border border-[#DFE5DE] p-3.5 transition group"
            >
              <span className="font-mono text-[10px] font-semibold text-[#16865A] block">01 · TODAY</span>
              <strong className="text-sm font-semibold text-[#101713] inline-flex items-center gap-1 mt-1">
                Today’s Menu <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
              </strong>
            </Link>
            <Link
              to="/student/weekly-menu"
              className="rounded-xl bg-[#F7F8F3] hover:bg-[#ECEFE9] border border-[#DFE5DE] p-3.5 transition group"
            >
              <span className="font-mono text-[10px] font-semibold text-[#16865A] block">02 · SCHEDULE</span>
              <strong className="text-sm font-semibold text-[#101713] inline-flex items-center gap-1 mt-1">
                Weekly Menu <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
              </strong>
            </Link>
            <Link
              to="/student/feedback"
              className="rounded-xl bg-[#B8E6C8]/30 hover:bg-[#B8E6C8]/50 border border-[#16865A]/25 p-3.5 transition group"
            >
              <span className="font-mono text-[10px] font-semibold text-[#123B2A] block">03 · ANONYMOUS</span>
              <strong className="text-sm font-semibold text-[#123B2A] inline-flex items-center gap-1 mt-1">
                Rate Dishes <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
              </strong>
            </Link>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-[#DFE5DE] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">
              FEEDBACK STATUS
            </p>
            <h2 className="font-display font-bold text-xl text-[#101713] mt-1">Your Anonymous Pulse</h2>
            <p className="text-xs text-[#46544C] mt-1">
              Ratings are stored without any student identity to guide menu quality.
            </p>
          </div>

          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#ECEFE9]/75 border border-[#DFE5DE] p-3.5">
                <span className="text-[11px] text-[#46544C] block">Submitted This Session</span>
                <strong className="font-display text-xl font-bold text-[#101713] tabular-nums">
                  {sessionSubmissions.length}
                </strong>
              </div>
              <div className="rounded-xl bg-[#F7F8F3] border border-[#DFE5DE] p-3.5">
                <span className="text-[11px] text-[#46544C] block">Campus Ratings Stored</span>
                <strong className="font-display text-xl font-bold text-[#101713] tabular-nums">
                  {summary?.totalSubmissions ?? 0}
                  {summary?.averageRating ? (
                    <span className="text-xs font-semibold text-[#16865A] ml-1">({summary.averageRating}/5)</span>
                  ) : null}
                </strong>
              </div>
            </div>

            {sessionSubmissions.length > 0 ? (
              <div className="text-xs text-[#123B2A] bg-[#B8E6C8]/30 border border-[#16865A]/20 rounded-xl p-3 flex items-center gap-2">
                <CheckCircle2 size={15} className="shrink-0 text-[#16865A]" />
                <span>
                  Latest rated: <b>{sessionSubmissions[0].dishName}</b> ({sessionSubmissions[0].rating}/5 stars)
                </span>
              </div>
            ) : (
              <p className="text-xs text-[#6C7B72]">You have not submitted a rating in this browser session yet.</p>
            )}
          </div>
        </section>
      </div>

      {/* Today's Menu Preview */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">
              TODAY’S SERVICE
            </p>
            <h2 className="font-display font-bold text-2xl text-[#101713] mt-0.5">Today’s Mess Menu</h2>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/student/weekly-menu" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123B2A] hover:text-[#16865A] transition">
              <CalendarDays size={14} /> Weekly Schedule
            </Link>
            <Link
              to="/student/menu"
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#ECEFE9] text-[#123B2A] px-3.5 py-2 rounded-full hover:bg-[#DFE5DE] transition"
            >
              Full Dish Cards <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {loading ? (
          <NourishLoader label="Loading today's published meals..." />
        ) : meals.length === 0 ? (
          <div className="bg-white border border-dashed border-[#CBD6CC] rounded-2xl p-8 text-center">
            <h3 className="font-bold text-base text-[#101713]">No menu published for today yet</h3>
            <p className="text-sm text-[#46544C] mt-1">
              Check the Weekly Menu or check back once the mess administrator publishes today’s schedule.
            </p>
          </div>
        ) : (
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {meals.map((meal) => (
              <StaggerItem key={meal.id}>
                <HoverCard className="h-full bg-white border border-[#DFE5DE] rounded-2xl p-5 flex flex-col justify-between hover:border-[#CBD6CC] transition-colors">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3.5 pb-2.5 border-b border-[#ECEFE9]">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#ECEFE9] text-[#123B2A]">
                        {MEAL_LABELS[meal.mealType] || meal.mealType}
                      </span>
                      <span className="font-mono text-[11px] text-[#6C7B72]">{meal.timing || "Scheduled"}</span>
                    </div>
                    <ul className="space-y-2">
                      {meal.dishes.map((d, i) => (
                        <li
                          key={`${d.dishId}-${i}`}
                          className="flex items-center justify-between text-sm border-b border-[#F7F8F3] last:border-0 pb-1.5 last:pb-0"
                        >
                          <span className="font-medium text-[#101713]">{d.dishName}</span>
                          {d.averageRating ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A5D21] tabular-nums">
                              <Star size={11} fill="#D6B36A" color="#D6B36A" /> {d.averageRating}
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    to="/student/feedback"
                    state={{ mealId: meal.id }}
                    className="mt-4 pt-3 border-t border-[#ECEFE9] text-xs font-semibold text-[#16865A] hover:text-[#123B2A] inline-flex items-center gap-1"
                  >
                    Rate this meal <ArrowRight size={13} />
                  </Link>
                </HoverCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </section>

      {/* Smart Recommendations & Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#DFE5DE] rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#B8E6C8]/35 text-[#123B2A]">
                <Sparkles size={11} className="text-[#16865A]" /> AI Simulation — Demo Mode
              </span>
              <h2 className="font-display font-bold text-xl text-[#101713] mt-1.5">Recommended For You Today</h2>
            </div>
            <Link to="/student/preferences" className="text-xs font-semibold text-[#16865A] hover:underline">
              Update Preferences →
            </Link>
          </div>

          {smartPicks.length === 0 ? (
            <p className="text-xs text-[#6C7B72]">Recommendations will appear once today’s menu is loaded.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {smartPicks.map((pick) => (
                <div key={pick.dishId} className="rounded-xl bg-[#F7F8F3] border border-[#DFE5DE] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase text-[#16865A]">
                      {MEAL_LABELS[pick.mealType]}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-[#123B2A] bg-[#B8E6C8]/45 px-2 py-0.5 rounded-full tabular-nums">
                      {pick.score}% match
                    </span>
                  </div>
                  <p className="font-display font-bold text-sm text-[#101713]">{pick.dishName}</p>
                  <p className="text-[11px] text-[#46544C] leading-snug capitalize">{pick.reason}.</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-[#DFE5DE] rounded-2xl p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-[#101713] flex items-center gap-2">
            <Megaphone size={16} className="text-[#16865A]" /> Mess Announcements & Timings
          </h2>
          {announcements.slice(0, 2).map((a) => (
            <div key={a.id} className="rounded-xl bg-[#F7F8F3] border border-[#DFE5DE] p-3.5 space-y-1">
              <p className="text-xs font-bold text-[#101713]">{a.title}</p>
              <p className="text-[11px] text-[#46544C]">{a.content}</p>
            </div>
          ))}
          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-[#46544C]">
            {(["breakfast", "lunch", "snacks", "dinner"] as MealType[]).map((m) => (
              <div key={m} className="flex items-center gap-1.5 bg-[#F7F8F3] border border-[#DFE5DE] rounded-lg px-2.5 py-2">
                <Clock size={11} className="text-[#16865A] shrink-0" />
                <span className="truncate">
                  <b className="text-[#101713]">{MEAL_LABELS[m]}:</b> {MEAL_TIMINGS[m]}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Food & Nutrition Insights */}
      <section className="space-y-4">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">
            GENERAL WELLNESS TIPS
          </p>
          <h2 className="font-display font-bold text-2xl text-[#101713]">Food & Nutrition Insights</h2>
          <p className="text-xs text-[#6C7B72] mt-0.5">
            General everyday dining habits (informational only, not medical advice).
          </p>
        </div>

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {nutritionInsights.map((item) => (
            <StaggerItem key={item.title}>
              <HoverCard className="h-full bg-white border border-[#DFE5DE] rounded-2xl p-5 space-y-2.5 hover:border-[#CBD6CC] transition-colors">
                <span className="w-9 h-9 rounded-xl bg-[#ECEFE9] text-[#123B2A] grid place-items-center">
                  <item.icon size={17} />
                </span>
                <h3 className="font-display font-bold text-sm text-[#101713]">{item.title}</h3>
                <p className="text-xs text-[#46544C] leading-relaxed">{item.text}</p>
              </HoverCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>
    </PageTransition>
  );
}
