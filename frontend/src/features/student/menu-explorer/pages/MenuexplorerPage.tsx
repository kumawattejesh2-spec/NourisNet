import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Star, Clock, Utensils } from "lucide-react";
import { apiRequest } from "../../../../api/client";
import { DishImage } from "../../../../components/shared/DishImage";
import { PageTransition, HoverCard, NourishLoader } from "../../../../components/motion/MotionPrimitives";

interface Dish {
  dishId: string;
  dishName: string;
  category?: string;
  description?: string;
  imageUrl?: string;
  dietaryTags?: string[];
  calories?: number;
  averageRating?: number | null;
  ratingCount?: number;
}

interface Meal {
  id: string;
  mealType: "breakfast" | "lunch" | "snacks" | "dinner";
  timing?: string;
  dishes: Dish[];
}

const MEAL_LABELS: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snacks: "Evening Snacks",
  dinner: "Dinner"
};

export function MenuexplorerPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeMealFilter, setActiveMealFilter] = useState<string>("all");

  useEffect(() => {
    apiRequest<{ data: { meals: Meal[] } }>("/public/menu/today")
      .then(menuRes => {
        setMeals(menuRes.data?.meals || []);
      })
      .catch(() => setError("Today’s menu is temporarily unavailable. Please try again shortly."))
      .finally(() => setLoading(false));
  }, []);

  const visibleMeals = activeMealFilter === "all" ? meals : meals.filter(m => m.mealType === activeMealFilter);

  return (
    <PageTransition className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#245B45]">STUDENT PORTAL · ANONYMOUS</p>
          <h1 className="font-['Manrope'] font-extrabold text-3xl text-[#173D30] mt-1">Today’s Mess Menu</h1>
          <p className="text-sm text-[#5F6F66] mt-1">
            Published meals for {new Date().toLocaleDateString("en-IN", { weekday: "long", month: "short", day: "numeric" })}.
          </p>
        </div>

        <Link
          to="/student/feedback"
          className="inline-flex items-center gap-2 bg-[#245B45] hover:bg-[#173D30] text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition self-start sm:self-auto"
        >
          <Star size={16} /> Rate & Give Feedback
        </Link>
      </div>

      {/* Meal Category Filter Bar */}
      <div className="bg-white border border-[#E2EAE3] rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#5F6F66]">Filter by Meal</span>
        <div className="flex flex-wrap gap-2">
          {["all", "breakfast", "lunch", "snacks", "dinner"].map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveMealFilter(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                activeMealFilter === tab
                  ? "bg-[#245B45] text-white shadow-xs"
                  : "bg-[#FAF9F5] text-[#4D5D54] border border-[#E2EAE3] hover:bg-[#EAF2E9]"
              }`}
            >
              {tab === "all" ? "All Meals" : MEAL_LABELS[tab]}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <NourishLoader label="Fetching today's dishes..." />
      ) : error ? (
        <div className="bg-white border border-red-200 rounded-2xl p-8 text-center text-sm text-red-700">{error}</div>
      ) : visibleMeals.length === 0 ? (
        <div className="bg-white border border-dashed border-[#CBD8CE] rounded-2xl p-10 text-center">
          <Utensils size={28} className="mx-auto text-[#7B8E82] mb-2" />
          <h3 className="font-bold text-base text-[#173D30]">No menu published for this selection</h3>
          <p className="text-sm text-[#5F6F66] mt-1">
            When the mess administrator publishes meals for today, they will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {visibleMeals.map(meal => (
            <section key={meal.id} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2EAE3] pb-2.5">
                <div className="flex items-center gap-3">
                  <h2 className="font-['Manrope'] font-extrabold text-xl text-[#173D30]">
                    {MEAL_LABELS[meal.mealType] || meal.mealType}
                  </h2>
                  {meal.timing && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5F6F66] bg-white border border-[#E2EAE3] px-2.5 py-1 rounded-full">
                      <Clock size={12} /> {meal.timing}
                    </span>
                  )}
                </div>
                <Link
                  to="/student/feedback"
                  state={{ mealId: meal.id }}
                  className="text-xs font-semibold text-[#245B45] hover:underline"
                >
                  Rate overall {MEAL_LABELS[meal.mealType]} →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {meal.dishes.map((dish, idx) => (
                  <HoverCard
                    key={`${dish.dishId}-${idx}`}
                    className="bg-white border border-[#E2EAE3] rounded-2xl overflow-hidden flex flex-col justify-between shadow-2xs hover:shadow-[0_14px_34px_rgba(23,61,48,0.08)] transition-shadow"
                  >
                    <div>
                      <div className="overflow-hidden">
                        <DishImage
                          src={dish.imageUrl}
                          alt={dish.dishName}
                          className="w-full h-36 object-cover transition-transform duration-500 hover:scale-105"
                        />
                      </div>
                      <div className="p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-['Manrope'] font-bold text-base text-[#173D30] leading-snug">
                            {dish.dishName}
                          </h3>
                          {dish.averageRating ? (
                            <span className="shrink-0 inline-flex items-center gap-1 bg-[#FFF8EB] border border-[#F5DFA8] text-[#9A5B00] text-xs font-bold px-2 py-0.5 rounded-full">
                              <Star size={11} fill="#F59E0B" color="#F59E0B" /> {dish.averageRating}
                            </span>
                          ) : (
                            <span className="shrink-0 text-[10px] font-medium text-[#7A8A80] bg-[#F5F7F4] px-2 py-0.5 rounded-full">
                              No ratings
                            </span>
                          )}
                        </div>

                        {dish.description && (
                          <p className="text-xs text-[#5F6F66] leading-relaxed line-clamp-2">{dish.description}</p>
                        )}

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {dish.category && (
                            <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md bg-[#EAF2E9] text-[#245B45]">
                              {dish.category}
                            </span>
                          )}
                          {(dish.dietaryTags || []).slice(0, 2).map(tag => (
                            <span key={tag} className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#FAF9F5] border border-[#E2EAE3] text-[#4D5D54]">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-[#F0F4F0] flex items-center justify-between bg-[#FCFDFB]">
                      <span className="text-[11px] text-[#6E7E74]">
                        {dish.ratingCount ? `${dish.ratingCount} rating${dish.ratingCount > 1 ? "s" : ""}` : "Be the first to rate"}
                      </span>
                      <Link
                        to="/student/feedback"
                        state={{ mealId: meal.id, dishName: dish.dishName }}
                        className="text-xs font-bold text-[#245B45] hover:text-[#173D30]"
                      >
                        Rate Dish →
                      </Link>
                    </div>
                  </HoverCard>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
