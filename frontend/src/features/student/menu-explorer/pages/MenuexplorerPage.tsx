import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Star, Clock, Utensils, Leaf, Sparkles } from "lucide-react";
import { apiRequest } from "../../../../api/client";
import { DishImage } from "../../../../components/shared/DishImage";
import { PageTransition, HoverCard, NourishLoader } from "../../../../components/motion/MotionPrimitives";
import { COMMON_DAILY_ITEMS, MEAL_LABELS, MealType } from "../../../../constants/messMenu";

interface Dish {
  dishId: string;
  dishName: string;
  category?: string;
  description?: string;
  imageUrl?: string;
  dietaryTags?: string[];
  isVegetarian?: boolean;
  calories?: number;
  averageRating?: number | null;
  ratingCount?: number;
}

interface Meal {
  id: string;
  serviceDate?: string;
  mealType: MealType;
  timing?: string;
  dishes: Dish[];
}

export function MenuexplorerPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [commonItems, setCommonItems] = useState<Record<string, string[]>>(COMMON_DAILY_ITEMS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeMealFilter, setActiveMealFilter] = useState<string>("all");
  const [vegOnly, setVegOnly] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("nourishnet.student.prefs");
      return saved ? Boolean(JSON.parse(saved).isVegetarian) : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    apiRequest<{ data: { meals: Meal[]; commonDailyItems?: Record<string, string[]> } }>("/public/menu/today")
      .then((menuRes) => {
        setMeals(menuRes.data?.meals || []);
        if (menuRes.data?.commonDailyItems) {
          setCommonItems(menuRes.data.commonDailyItems);
        }
      })
      .catch(() => setError("Today’s menu is temporarily unavailable. Please try again shortly."))
      .finally(() => setLoading(false));
  }, []);

  const visibleMeals = activeMealFilter === "all" ? meals : meals.filter((m) => m.mealType === activeMealFilter);

  return (
    <PageTransition className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">
            STUDENT PORTAL · DAILY MENU
          </p>
          <h1 className="font-display font-bold text-3xl text-[#101713] mt-1">Today’s Mess Menu</h1>
          <p className="text-sm text-[#46544C] mt-1">
            Published meals for{" "}
            {new Date().toLocaleDateString("en-IN", { weekday: "long", month: "short", day: "numeric", year: "numeric" })}.
          </p>
        </div>

        <Link
          to="/student/feedback"
          className="inline-flex items-center gap-2 bg-[#123B2A] hover:bg-[#16865A] text-white font-semibold text-sm px-5 py-2.5 rounded-full transition self-start sm:self-auto shadow-sm"
        >
          <Star size={15} /> Rate & Give Feedback
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-[#DFE5DE] rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#6C7B72] mr-1">Meal:</span>
          {(["all", "breakfast", "lunch", "snacks", "dinner"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveMealFilter(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                activeMealFilter === tab
                  ? "bg-[#123B2A] text-white shadow-sm"
                  : "bg-[#F7F8F3] text-[#46544C] border border-[#DFE5DE] hover:bg-[#ECEFE9]"
              }`}
            >
              {tab === "all" ? "All Meals" : MEAL_LABELS[tab]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setVegOnly((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
            vegOnly
              ? "bg-[#B8E6C8]/40 border-[#16865A] text-[#123B2A]"
              : "bg-white border-[#DFE5DE] text-[#46544C] hover:bg-[#F7F8F3]"
          }`}
        >
          <Leaf size={13} className={vegOnly ? "text-[#16865A]" : "text-[#6C7B72]"} />
          {vegOnly ? "Veg-Only Filter: ON" : "Hide Non-Veg Dishes"}
        </button>
      </div>

      {loading ? (
        <NourishLoader label="Fetching today's dishes..." />
      ) : error ? (
        <div className="bg-white border border-red-200 rounded-2xl p-8 text-center text-sm text-red-700">{error}</div>
      ) : visibleMeals.length === 0 ? (
        <div className="bg-white border border-dashed border-[#CBD6CC] rounded-2xl p-10 text-center">
          <Utensils size={28} className="mx-auto text-[#6C7B72] mb-2" />
          <h3 className="font-bold text-base text-[#101713]">No menu published for this selection</h3>
          <p className="text-sm text-[#46544C] mt-1">
            When the mess administrator publishes meals for today, they will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-9">
          {visibleMeals.map((meal) => {
            const filteredDishes = vegOnly ? meal.dishes.filter((d) => d.isVegetarian !== false) : meal.dishes;
            const dailyExtras = commonItems[meal.mealType] || [];

            return (
              <section key={meal.id} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFE5DE] pb-3">
                  <div className="flex items-center gap-3">
                    <h2 className="font-display font-bold text-xl text-[#101713]">
                      {MEAL_LABELS[meal.mealType] || meal.mealType}
                    </h2>
                    {meal.timing && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#46544C] bg-white border border-[#DFE5DE] px-2.5 py-1 rounded-full">
                        <Clock size={11} className="text-[#16865A]" /> {meal.timing}
                      </span>
                    )}
                  </div>
                  <Link
                    to="/student/feedback"
                    state={{ mealId: meal.id }}
                    className="text-xs font-semibold text-[#16865A] hover:text-[#123B2A] hover:underline"
                  >
                    Rate overall {MEAL_LABELS[meal.mealType]} →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {filteredDishes.map((dish, idx) => {
                    const isVeg = dish.isVegetarian !== false;
                    return (
                      <HoverCard
                        key={`${dish.dishId}-${idx}`}
                        className="bg-white border border-[#DFE5DE] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#CBD6CC] hover:shadow-[0_14px_34px_rgba(16,23,19,0.06)] transition-all"
                      >
                        <div>
                          <div className="relative overflow-hidden">
                            <DishImage
                              src={dish.imageUrl}
                              alt={dish.dishName}
                              className="w-full h-36 object-cover transition-transform duration-500 hover:scale-105"
                            />
                            <span
                              className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shadow-sm ${
                                isVeg ? "bg-white/95 text-[#16865A]" : "bg-red-600 text-white"
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${isVeg ? "bg-[#16865A]" : "bg-white"}`} />
                              {isVeg ? "VEG" : "NON-VEG"}
                            </span>
                          </div>
                          <div className="p-4 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-display font-bold text-base text-[#101713] leading-snug">
                                {dish.dishName}
                              </h3>
                              {dish.category && (
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#ECEFE9] text-[#123B2A] shrink-0">
                                  {dish.category}
                                </span>
                              )}
                            </div>
                            {dish.description && (
                              <p className="text-xs text-[#46544C] line-clamp-2">{dish.description}</p>
                            )}
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {dish.calories && (
                                <span className="font-mono text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#F7F8F3] text-[#46544C] border border-[#DFE5DE]">
                                  {dish.calories} kcal
                                </span>
                              )}
                              {dish.dietaryTags?.slice(0, 2).map((tag) => (
                                <span
                                  key={tag}
                                  className={`text-[10px] font-medium px-2 py-0.5 rounded-md border ${
                                    tag === "Non-Vegetarian"
                                      ? "bg-red-50 text-red-700 border-red-200"
                                      : "bg-[#F7F8F3] text-[#46544C] border-[#DFE5DE]"
                                  }`}
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="px-4 py-3 border-t border-[#ECEFE9] bg-[#F7F8F3]/60 flex items-center justify-between gap-2">
                          {dish.averageRating !== null && dish.averageRating !== undefined ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#101713] tabular-nums">
                              <Star size={12} className="fill-[#D6B36A] text-[#D6B36A]" />
                              {dish.averageRating.toFixed(1)}
                              <span className="font-normal text-[#6C7B72]">({dish.ratingCount})</span>
                            </span>
                          ) : (
                            <span className="text-xs text-[#6C7B72]">No ratings yet</span>
                          )}

                          <Link
                            to="/student/feedback"
                            state={{ mealId: meal.id, dishName: dish.dishName }}
                            className="text-xs font-semibold text-[#16865A] hover:text-[#123B2A] hover:underline"
                          >
                            Rate dish →
                          </Link>
                        </div>
                      </HoverCard>
                    );
                  })}
                </div>

                {dailyExtras.length > 0 && (
                  <div className="bg-white border border-[#DFE5DE] rounded-2xl p-4 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123B2A] mr-2">
                      <Sparkles size={13} className="text-[#D6B36A]" />
                      Common Daily {MEAL_LABELS[meal.mealType]} Items:
                    </span>
                    {dailyExtras.map((item) => (
                      <span
                        key={item}
                        className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#F7F8F3] border border-[#DFE5DE] text-[#46544C]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </PageTransition>
  );
}
