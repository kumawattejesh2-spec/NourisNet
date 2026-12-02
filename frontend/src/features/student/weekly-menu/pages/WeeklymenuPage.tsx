import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Clock, Star } from "lucide-react";
import { apiRequest } from "../../../../api/client";
import { PageTransition, HoverCard, NourishLoader } from "../../../../components/motion/MotionPrimitives";

type Dish = { dishId: string; dishName: string; category?: string; averageRating?: number | null; dietaryTags?: string[] };
type Meal = {
  id: string;
  serviceDate: string;
  mealType: "breakfast" | "lunch" | "snacks" | "dinner";
  timing?: string;
  dishes: Dish[];
};

const MEAL_ORDER: Record<string, number> = { breakfast: 0, lunch: 1, snacks: 2, dinner: 3 };
const MEAL_LABELS: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snacks: "Evening Snacks",
  dinner: "Dinner"
};

export function WeeklymenuPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [day, setDay] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<{ data: { meals: Meal[] } }>("/public/menu/weekly")
      .then(r => setMeals((r.data.meals || []).filter(m => m.serviceDate)))
      .catch(() => setError("The published weekly menu is temporarily unavailable."))
      .finally(() => setLoading(false));
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);

  const days = useMemo(() => {
    return [...new Set(meals.map(m => m.serviceDate))].sort();
  }, [meals]);

  useEffect(() => {
    if (days.length && !days.includes(day)) {
      setDay(days.find(d => d === todayStr) || days[0]);
    }
  }, [days, day, todayStr]);

  const activeMeals = useMemo(() => {
    return meals
      .filter(m => m.serviceDate === day)
      .sort((a, b) => (MEAL_ORDER[a.mealType] ?? 9) - (MEAL_ORDER[b.mealType] ?? 9));
  }, [meals, day]);

  const formatDayShort = (d: string) =>
    new Date(`${d}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#245B45]">PUBLISHED SCHEDULE</p>
          <h1 className="font-['Manrope'] font-extrabold text-3xl text-[#173D30] mt-1">Weekly Mess Menu</h1>
          <p className="text-sm text-[#5F6F66] mt-1">
            Switch between Monday and Sunday to preview Breakfast, Lunch, Evening Snacks, and Dinner.
          </p>
        </div>
        <Link
          to="/student/feedback"
          className="inline-flex items-center gap-2 bg-[#245B45] hover:bg-[#173D30] text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition self-start"
        >
          <Star size={15} /> Share Meal Feedback
        </Link>
      </div>

      {loading ? (
        <NourishLoader label="Loading weekly schedule..." />
      ) : error ? (
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-sm text-red-700">{error}</div>
      ) : days.length === 0 ? (
        <div className="bg-white border border-dashed border-[#CBD8CE] rounded-2xl p-10 text-center">
          <CalendarDays size={28} className="mx-auto text-[#7B8E82] mb-2" />
          <h3 className="font-bold text-base text-[#173D30]">No weekly menu published yet</h3>
          <p className="text-sm text-[#5F6F66] mt-1">When the mess administrator publishes weekly meals, they appear here.</p>
        </div>
      ) : (
        <>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {days.map(d => {
              const isToday = d === todayStr;
              const isActive = d === day;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDay(d)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition flex items-center gap-2 ${
                    isActive
                      ? "bg-[#245B45] text-white border-[#245B45] shadow-xs"
                      : isToday
                        ? "bg-[#EAF2E9] text-[#173D30] border-[#B6D5BE]"
                        : "bg-white text-[#4D5D54] border-[#E2EAE3] hover:bg-[#F5F9F6]"
                  }`}
                >
                  <span>{formatDayShort(d)}</span>
                  {isToday && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isActive ? "bg-white/20 text-white" : "bg-[#245B45] text-white"
                      }`}
                    >
                      Today
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeMeals.length === 0 ? (
            <p className="text-sm text-[#5F6F66]">No meals published for this day.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {activeMeals.map(m => (
                <HoverCard key={m.id} className="bg-white border border-[#E2EAE3] rounded-2xl p-5 flex flex-col justify-between shadow-2xs">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EAF2E9] text-[#245B45]">
                        {MEAL_LABELS[m.mealType] || m.mealType}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#5F6F66]">
                        <Clock size={12} /> {m.timing || "Scheduled"}
                      </span>
                    </div>

                    <ul className="divide-y divide-[#F1F5F1]">
                      {m.dishes.map((dish, i) => (
                        <li key={`${dish.dishId}-${i}`} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-[#173D30]">{dish.dishName}</p>
                            {dish.category && (
                              <span className="text-[11px] text-[#6B7B71] capitalize">{dish.category}</span>
                            )}
                          </div>
                          {dish.averageRating && (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#9A5B00]">
                              <Star size={11} fill="#F59E0B" color="#F59E0B" /> {dish.averageRating}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {day === todayStr && (
                    <Link
                      to="/student/feedback"
                      state={{ mealId: m.id }}
                      className="mt-4 pt-3 border-t border-[#F1F5F1] text-xs font-semibold text-[#245B45] hover:underline"
                    >
                      Share anonymous feedback →
                    </Link>
                  )}
                </HoverCard>
              ))}
            </div>
          )}
        </>
      )}
    </PageTransition>
  );
}
