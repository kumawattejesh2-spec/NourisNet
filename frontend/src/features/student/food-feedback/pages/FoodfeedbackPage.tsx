import { FormEvent, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Star, CheckCircle2, AlertCircle, Lock } from "lucide-react";
import { apiRequest } from "../../../../api/client";
import { PageTransition } from "../../../../components/motion/MotionPrimitives";
import { QUICK_FEEDBACK_TAGS, MEAL_LABELS, MealType } from "../../../../constants/messMenu";

type Meal = { id: string; mealType: MealType; timing?: string; dishes: { dishId: string; dishName: string }[] };

const FEEDBACK_CATEGORIES = QUICK_FEEDBACK_TAGS;

const RATING_LABELS = ["", "1 — Very Poor", "2 — Poor", "3 — Average", "4 — Good", "5 — Excellent"];

export function FoodfeedbackPage() {
  const location = useLocation();
  const routeState = (location.state as { mealId?: string; dishName?: string } | null) || null;
  const reduced = useReducedMotion();

  const [meals, setMeals] = useState<Meal[]>([]);
  const [mealId, setMealId] = useState(routeState?.mealId || "");
  const [feedbackScope, setFeedbackScope] = useState<"dish" | "overall">("dish");
  const [dishName, setDishName] = useState(routeState?.dishName || "");
  const [rating, setRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comments, setComments] = useState("");
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [submittedList, setSubmittedList] = useState<Array<{ mealType: string; dishName: string; rating: number; createdAt: string }>>(() => {
    try {
      const raw = sessionStorage.getItem("nourishnet-submitted-history");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    apiRequest<{ data: { meals: Meal[] } }>("/public/menu/today")
      .then((r) => {
        const list = r.data.meals || [];
        setMeals(list);
        if (!routeState?.mealId && list[0]) {
          setMealId(list[0].id);
        }
      })
      .catch(() =>
        setStatus({ type: "error", text: "Today’s menu could not be loaded right now. Please refresh shortly." })
      );
  }, [routeState?.mealId]);

  const selectedMeal = meals.find((m) => m.id === mealId);
  const selectedDishObj = selectedMeal?.dishes.find((d) => d.dishName === dishName);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!mealId || rating < 1) return;
    if (feedbackScope === "dish" && !dishName) return;

    setBusy(true);
    setStatus(null);
    try {
      let anonymousKey = sessionStorage.getItem("nourishnet-anonymous-session");
      if (!anonymousKey) {
        anonymousKey = crypto.randomUUID();
        sessionStorage.setItem("nourishnet-anonymous-session", anonymousKey);
      }

      const targetLabel = feedbackScope === "overall" ? "Overall Meal Experience" : dishName;

      await apiRequest("/public/feedback", {
        method: "POST",
        body: JSON.stringify({
          anonymousKey,
          mealId,
          dishId: feedbackScope === "dish" ? selectedDishObj?.dishId : undefined,
          dishName: targetLabel,
          feedbackScope,
          rating,
          quickTags: selectedTags,
          comments
        })
      });

      const newEntry = {
        mealType: selectedMeal?.mealType || "meal",
        dishName: targetLabel,
        rating,
        createdAt: new Date().toISOString()
      };
      const nextHistory = [newEntry, ...submittedList];
      setSubmittedList(nextHistory);
      sessionStorage.setItem("nourishnet-submitted-history", JSON.stringify(nextHistory));

      setStatus({
        type: "success",
        text: `Thank you! Your anonymous ${rating}-star rating for ${targetLabel} has been saved.`
      });
      setRating(0);
      setSelectedTags([]);
      setComments("");
    } catch (err) {
      setStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Feedback could not be submitted."
      });
    } finally {
      setBusy(false);
    }
  }

  const displayStar = hoveredStar || rating;

  return (
    <PageTransition className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 space-y-6">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">
            PRIVATE & ANONYMOUS FEEDBACK
          </p>
          <h1 className="font-display font-bold text-3xl text-[#101713] mt-1">Rate Today’s Food</h1>
          <p className="text-sm text-[#46544C] mt-1">
            Rate an individual dish or your overall meal experience. Zero personal details are collected.
          </p>
        </div>

        <form onSubmit={submit} className="bg-white border border-[#DFE5DE] rounded-2xl p-6 sm:p-8 space-y-6 shadow-[0_8px_24px_rgba(16,23,19,0.03)]">
          {/* Scope Toggle */}
          <div>
            <span className="block text-xs font-semibold text-[#101713] mb-2">What are you rating?</span>
            <div className="grid grid-cols-2 gap-2.5 p-1 bg-[#F7F8F3] rounded-xl border border-[#DFE5DE]">
              <button
                type="button"
                onClick={() => setFeedbackScope("dish")}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition ${
                  feedbackScope === "dish"
                    ? "bg-[#123B2A] text-white shadow-sm"
                    : "text-[#46544C] hover:text-[#101713]"
                }`}
              >
                Individual Dish
              </button>
              <button
                type="button"
                onClick={() => {
                  setFeedbackScope("overall");
                  setDishName("");
                }}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition ${
                  feedbackScope === "overall"
                    ? "bg-[#123B2A] text-white shadow-sm"
                    : "text-[#46544C] hover:text-[#101713]"
                }`}
              >
                Overall Meal Experience
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#101713]">Meal Category</span>
              <select
                value={mealId}
                onChange={(e) => {
                  setMealId(e.target.value);
                  setDishName("");
                }}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFE5DE] bg-[#F7F8F3]/60 text-sm focus:bg-white focus:outline-none focus:border-[#16865A]"
              >
                <option value="">Choose a meal</option>
                {meals.map((m) => (
                  <option key={m.id} value={m.id}>
                    {MEAL_LABELS[m.mealType] || m.mealType}
                  </option>
                ))}
              </select>
            </label>

            {feedbackScope === "dish" && (
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#101713]">Dish</span>
                <select
                  value={dishName}
                  onChange={(e) => setDishName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFE5DE] bg-[#F7F8F3]/60 text-sm focus:bg-white focus:outline-none focus:border-[#16865A]"
                >
                  <option value="">Choose a dish</option>
                  {selectedMeal?.dishes.map((d, i) => (
                    <option key={`${d.dishId}-${i}`} value={d.dishName}>
                      {d.dishName}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {/* 1-5 Star Scale */}
          <fieldset>
            <legend className="text-xs font-semibold text-[#101713] mb-2">Your Rating</legend>
            <div
              className="flex items-center gap-2"
              role="radiogroup"
              aria-label="Rate from one to five stars"
              onMouseLeave={() => setHoveredStar(0)}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <motion.button
                  type="button"
                  key={n}
                  whileTap={reduced ? undefined : { scale: 0.92 }}
                  whileHover={reduced ? undefined : { scale: 1.06 }}
                  aria-label={RATING_LABELS[n]}
                  aria-pressed={rating === n}
                  onMouseEnter={() => setHoveredStar(n)}
                  onClick={() => setRating(n)}
                  className={`p-3 rounded-xl border transition ${
                    displayStar >= n
                      ? "bg-[#D6B36A]/15 border-[#D6B36A] text-[#D6B36A] shadow-sm"
                      : "bg-[#F7F8F3] border-[#DFE5DE] text-[#CBD6CC] hover:text-[#D6B36A]"
                  }`}
                >
                  <Star size={22} fill="currentColor" />
                </motion.button>
              ))}
            </div>
            <p className="text-xs font-medium text-[#46544C] mt-2">
              {displayStar ? RATING_LABELS[displayStar] : "Select 1 to 5 stars"}
            </p>
          </fieldset>

          {/* Optional Feedback Categories */}
          <fieldset>
            <legend className="text-xs font-semibold text-[#101713] mb-2">
              Feedback Categories <span className="font-normal text-[#6C7B72]">(optional)</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {FEEDBACK_CATEGORIES.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    type="button"
                    key={tag}
                    aria-pressed={active}
                    onClick={() => setSelectedTags((s) => (s.includes(tag) ? s.filter((x) => x !== tag) : [...s, tag]))}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                      active
                        ? "bg-[#123B2A] border-[#123B2A] text-white font-semibold"
                        : "bg-white border-[#DFE5DE] text-[#46544C] hover:bg-[#ECEFE9]"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Optional Suggestion */}
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#101713]">
              What would you like us to improve? <span className="font-normal text-[#6C7B72]">(optional)</span>
            </span>
            <textarea
              value={comments}
              maxLength={500}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Share a suggestion about taste, freshness, portion size, oil/spice level, or variety…"
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFE5DE] bg-[#F7F8F3]/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16865A]/25 focus:border-[#16865A]"
            />
          </label>

          <button
            type="submit"
            disabled={busy || !rating || !mealId || (feedbackScope === "dish" && !dishName)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#123B2A] hover:bg-[#16865A] disabled:opacity-50 text-white font-semibold text-sm px-6 py-3 rounded-full transition shadow-sm"
          >
            {busy ? "Submitting…" : "Submit Feedback"}
          </button>

          {status && (
            <motion.div
              initial={reduced ? undefined : { opacity: 0, y: 6 }}
              animate={reduced ? undefined : { opacity: 1, y: 0 }}
              role="status"
              className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2 ${
                status.type === "success"
                  ? "bg-[#B8E6C8]/35 border border-[#16865A]/30 text-[#123B2A]"
                  : "bg-red-50 border border-red-200 text-red-800"
              }`}
            >
              {status.type === "success" ? <CheckCircle2 size={16} className="text-[#16865A]" /> : <AlertCircle size={16} />}
              <span>{status.text}</span>
            </motion.div>
          )}
        </form>
      </div>

      {/* Right Column */}
      <aside className="lg:col-span-5 space-y-5">
        <div className="bg-[#101713] text-[#F7F8F3] border border-white/10 rounded-2xl p-6 space-y-2.5">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B8E6C8]">
            <Lock size={13} className="text-[#16865A]" /> PRIVACY GUARANTEE
          </div>
          <h2 className="font-display font-bold text-lg text-white">100% Anonymous by Design</h2>
          <p className="text-xs text-[#A8B8AE] leading-relaxed">
            Your submission never includes your name, email, phone number, or student ID. A temporary random session
            token prevents accidental duplicate ratings for the same dish within this browser session.
          </p>
        </div>

        <div className="bg-white border border-[#DFE5DE] rounded-2xl p-6 space-y-3">
          <h3 className="font-display font-bold text-base text-[#101713]">
            Submitted in This Session ({submittedList.length})
          </h3>
          {submittedList.length === 0 ? (
            <p className="text-xs text-[#6C7B72]">No feedback submitted yet in this session.</p>
          ) : (
            <ul className="divide-y divide-[#ECEFE9]">
              {submittedList.slice(0, 6).map((item, i) => (
                <li key={i} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-semibold text-[#101713]">{item.dishName}</p>
                    <span className="text-[#6C7B72] capitalize">{item.mealType}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-bold text-[#7A5D21] bg-[#D6B36A]/15 px-2.5 py-0.5 rounded-full tabular-nums">
                    <Star size={11} fill="#D6B36A" color="#D6B36A" /> {item.rating}/5
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </PageTransition>
  );
}
