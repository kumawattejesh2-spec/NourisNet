import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Clock, Star, Leaf, Sparkles } from "lucide-react";
import { apiRequest } from "../../../../api/client";
import { PageTransition, HoverCard, NourishLoader } from "../../../../components/motion/MotionPrimitives";
import { COMMON_DAILY_ITEMS, MEAL_LABELS, MealType } from "../../../../constants/messMenu";

type Dish = {
  dishId: string;
  dishName: string;
  category?: string;
  averageRating?: number | null;
  dietaryTags?: string[];
  isVegetarian?: boolean;
};

type Meal = {
  id: string;
  serviceDate: string;
  mealType: MealType;
  timing?: string;
  dishes: Dish[];
};

const MEAL_ORDER: Record<string, number> = { breakfast: 0, lunch: 1, snacks: 2, dinner: 3 };

export function WeeklymenuPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [commonItems, setCommonItems] = useState<Record<string, string[]>>(COMMON_DAILY_ITEMS);
  const [day, setDay] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<{ data: { meals: Meal[]; commonDailyItems?: Record<string, string[]> } }>("/public/menu/weekly")
      .then((r) => {
        setMeals((r.data.meals || []).filter((m) => m.serviceDate));
        if (r.data.commonDailyItems) setCommonItems(r.data.commonDailyItems);
      })
      .catch(() => setError("The published weekly menu is temporarily unavailable."))
      .finally(() => setLoading(false));
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);

  const days = useMemo(() => {
    return [...new Set(meals.map((m) => m.serviceDate))].sort();
  }, [meals]);

  useEffect(() => {
    if (days.length && !days.includes(day)) {
      setDay(days.find((d) => d === todayStr) || days[0]);
    }
  }, [days, day, todayStr]);

  const activeMeals = useMemo(() => {
    return meals
      .filter((m) => m.serviceDate === day)
      .sort((a, b) => (MEAL_ORDER[a.mealType] ?? 9) - (MEAL_ORDER[b.mealType] ?? 9));
  }, [meals, day]);

  const formatDayShort = (d: string) =>
    new Date(`${d}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">
            PUBLISHED SCHEDULE · 30 NOV – 06 DEC 2026
          </p>
          <h1 className="font-display font-bold text-3xl text-[#101713] mt-1">Weekly Mess Menu</h1>
          <p className="text-sm text-[#46544C] mt-1">
            Switch between Monday and Sunday to preview Breakfast, Lunch, High Tea, and Dinner.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 self-start">
          <button
            type="button"
            onClick={() => setVegOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition ${
              vegOnly
                ? "bg-[#B8E6C8]/40 border-[#16865A] text-[#123B2A]"
                : "bg-white border-[#DFE5DE] text-[#46544C] hover:bg-[#ECEFE9]"
            }`}
          >
            <Leaf size={13} className={vegOnly ? "text-[#16865A]" : "text-[#6C7B72]"} />
            {vegOnly ? "Veg-Only: ON" : "Hide Non-Veg"}
          </button>
          <Link
            to="/student/feedback"
            className="inline-flex items-center gap-2 bg-[#123B2A] hover:bg-[#16865A] text-white font-semibold text-sm px-4 py-2 rounded-full transition shadow-sm"
          >
            <Star size={14} /> Share Meal Feedback
          </Link>
        </div>
      </div>

      {loading ? (
        <NourishLoader label="Loading weekly schedule..." />
      ) : error ? (
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-sm text-red-700">{error}</div>
      ) : days.length === 0 ? (
        <div className="bg-white border border-dashed border-[#CBD6CC] rounded-2xl p-10 text-center">
          <CalendarDays size={28} className="mx-auto text-[#6C7B72] mb-2" />
          <h3 className="font-bold text-base text-[#101713]">No weekly menu published yet</h3>
          <p className="text-sm text-[#46544C] mt-1">When the mess administrator publishes weekly meals, they appear here.</p>
        </div>
      ) : (
        <>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {days.map((d) => {
              const isToday = d === todayStr;
              const isSelected = d === day;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDay(d)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                    isSelected
                      ? "bg-[#123B2A] text-white border-[#123B2A] shadow-sm"
                      : "bg-white text-[#46544C] border-[#DFE5DE] hover:bg-[#ECEFE9]"
                  }`}
                >
                  {formatDayShort(d)}
                  {isToday ? " · Today" : ""}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {activeMeals.map((meal) => {
              const visibleDishes = vegOnly ? meal.dishes.filter((d) => d.isVegetarian !== false) : meal.dishes;
              const dailyExtras = commonItems[meal.mealType] || [];
              return (
                <HoverCard key={meal.id} className="bg-white border border-[#DFE5DE] rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-[#ECEFE9] pb-3.5">
                    <div>
                      <h2 className="font-display font-bold text-lg text-[#101713]">
                        {MEAL_LABELS[meal.mealType] || meal.mealType}
                      </h2>
                      {meal.timing && (
                        <p className="font-mono text-[11px] text-[#6C7B72] inline-flex items-center gap-1 mt-0.5">
                          <Clock size={11} className="text-[#16865A]" /> {meal.timing}
                        </p>
                      )}
                    </div>
                    <Link
                      to="/student/feedback"
                      state={{ mealId: meal.id }}
                      className="text-xs font-semibold text-[#16865A] hover:text-[#123B2A] hover:underline"
                    >
                      Rate meal →
                    </Link>
                  </div>

                  <ul className="space-y-2">
                    {visibleDishes.map((d, idx) => {
                      const isVeg = d.isVegetarian !== false;
                      return (
                        <li
                          key={`${d.dishId}-${idx}`}
                          className="flex items-center justify-between gap-3 py-2.5 px-3.5 rounded-xl bg-[#F7F8F3] border border-[#DFE5DE]"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-2.5 h-2.5 rounded-full shrink-0 ${isVeg ? "bg-[#16865A]" : "bg-red-600"}`}
                              title={isVeg ? "Vegetarian" : "Non-Vegetarian"}
                            />
                            <div className="min-w-0">
                              <span className="text-sm font-semibold text-[#101713] block truncate">
                                {d.dishName}
                                {!isVeg && (
                                  <span className="ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700">
                                    NON-VEG
                                  </span>
                                )}
                              </span>
                              {d.category && (
                                <span className="font-mono text-[10px] text-[#6C7B72] capitalize">{d.category}</span>
                              )}
                            </div>
                          </div>
                          {d.averageRating !== null && d.averageRating !== undefined && (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#101713] shrink-0 tabular-nums">
                              <Star size={12} className="fill-[#D6B36A] text-[#D6B36A]" />
                              {d.averageRating.toFixed(1)}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  {dailyExtras.length > 0 && (
                    <div className="pt-2.5 border-t border-[#ECEFE9]">
                      <p className="text-[11px] font-semibold text-[#46544C] flex items-center gap-1 mb-1">
                        <Sparkles size={11} className="text-[#D6B36A]" /> Common Daily Items:
                      </p>
                      <p className="text-xs text-[#6C7B72] leading-relaxed">{dailyExtras.join(" · ")}</p>
                    </div>
                  )}
                </HoverCard>
              );
            })}
          </div>
        </>
      )}
    </PageTransition>
  );
}
