import { useCallback, useEffect, useState } from "react";
import {
  Star,
  Sparkles,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  AlertTriangle,
  MessageCircle,
  TrendingUp,
  Users,
  SlidersHorizontal,
  CalendarDays,
  Utensils,
  ChevronRight,
  RotateCcw,
  Activity,
  CheckCircle2,
} from "lucide-react";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { apiRequest } from "../../../../api/client";

const GREEN = "#245B45";

export function StudentfeedbackPage() {
  const [feedback, setFeedback] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [report, setReport] = useState<any>(null);
  const [dishes, setDishes] = useState<any[]>([]);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [mealType, setMealType] = useState("all");
  const [dish, setDish] = useState("all");
  const [rating, setRating] = useState("0");

  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const buildQuery = useCallback(() => {
    const params = new URLSearchParams();

    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (mealType !== "all") params.set("mealType", mealType);
    if (dish !== "all") params.set("dish", dish);
    if (rating !== "0") params.set("rating", rating);

    const qs = params.toString();
    return qs ? `?${qs}` : "";
  }, [from, to, mealType, dish, rating]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");

    const qs = buildQuery();

    try {
      const [fbRes, anRes, repRes, dRes] = await Promise.all([
        apiRequest<{ data: { feedback: any[] } }>(`/admin/feedback${qs}`),
        apiRequest<{ data: any }>(`/admin/feedback/analytics${qs}`),
        apiRequest<{ data: { report: any } }>(`/admin/feedback/ai-summary${qs}`),
        apiRequest<{ data: { dishes: any[] } }>("/admin/dishes"),
      ]);

      setFeedback(fbRes.data?.feedback || []);
      setAnalytics(anRes.data || null);
      setReport(repRes.data?.report || null);
      setDishes(dRes.data?.dishes || []);
    } catch (e: any) {
      setError(e?.message || "Unable to load feedback data.");
    } finally {
      setLoading(false);
    }
  }, [buildQuery]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleRegenerateSummary = async () => {
    setGenerating(true);

    try {
      const res = await apiRequest<{ data: { report: any } }>(
        `/admin/feedback/ai-summary${buildQuery()}`,
        { method: "POST" }
      );

      setReport(res.data?.report || null);
    } catch (e: any) {
      setError(e?.message || "Unable to generate summary.");
    } finally {
      setGenerating(false);
    }
  };

  const resetFilters = () => {
    setFrom("");
    setTo("");
    setMealType("all");
    setDish("all");
    setRating("0");
  };

  const activeFilters =
    Number(!!from) +
    Number(!!to) +
    Number(mealType !== "all") +
    Number(dish !== "all") +
    Number(rating !== "0");

  const modeBadge =
    report?.mode === "ai-generated"
      ? {
          label: `AI Generated (${report.modelName || "LLM"})`,
          cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
        }
      : report?.mode === "insufficient-data"
        ? {
            label: "Insufficient Data",
            cls: "bg-amber-50 text-amber-800 border-amber-200",
          }
        : {
            label: "Statistical Analysis",
            cls: "bg-slate-100 text-slate-700 border-slate-200",
          };

  const averageRating = Number(analytics?.averageRating || 0);
  const positive = Number(analytics?.positivePercentage || 0);
  const negative = Number(analytics?.negativePercentage || 0);

  return (
    <div className="space-y-7 pb-8">

      {/* HEADER */}
      <section className="relative overflow-hidden rounded-3xl bg-[#173D30] p-6 sm:p-8 text-white shadow-lg">
        <div className="absolute -right-16 -top-20 w-64 h-64 rounded-full bg-white/5 blur-2xl" />
        <div className="absolute right-32 -bottom-28 w-64 h-64 rounded-full bg-emerald-400/10 blur-2xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/10 px-3 py-1.5 text-[10px] font-bold tracking-widest text-emerald-100">
              <Activity size={13} />
              STUDENT VOICE INTELLIGENCE
            </div>

            <h1 className="font-['Manrope'] font-extrabold text-2xl sm:text-3xl lg:text-4xl mt-4">
              Feedback & Insights
            </h1>

            <p className="text-sm text-emerald-100/75 mt-2 max-w-xl leading-relaxed">
              Understand student satisfaction, discover food preferences,
              and identify areas that need improvement.
            </p>

            <div className="flex items-center gap-2 mt-5 text-xs text-emerald-100/70">
              <CheckCircle2 size={14} />
              Anonymous student feedback analytics
            </div>
          </div>

          <button
            type="button"
            onClick={handleRegenerateSummary}
            disabled={generating || loading}
            className="relative inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#173D30] px-5 py-3 text-xs font-bold hover:bg-emerald-50 transition disabled:opacity-60 shadow-md"
          >
            <Sparkles size={16} />
            {generating ? "Generating..." : "Generate AI Insights"}
            <RefreshCw
              size={13}
              className={generating ? "animate-spin" : ""}
            />
          </button>
        </div>
      </section>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadAll}
            className="font-bold underline shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* FILTERS */}
      <section className="bg-white border border-[#E2EAE3] rounded-2xl p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#EAF3EC] text-[#245B45] grid place-items-center">
              <SlidersHorizontal size={17} />
            </div>

            <div>
              <h2 className="font-['Manrope'] font-bold text-sm text-[#173D30]">
                Filter Feedback
              </h2>
              <p className="text-[11px] text-[#819087]">
                Refine your analytics
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#245B45] hover:underline"
          >
            <RotateCcw size={13} />
            Reset Filters
            {activeFilters > 0 && (
              <span className="bg-[#EAF3EC] px-2 py-0.5 rounded-full">
                {activeFilters}
              </span>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <label className="space-y-1.5">
            <span className="text-[11px] font-bold text-[#69796F] flex items-center gap-1">
              <CalendarDays size={12} /> From Date
            </span>
            <input
              type="date"
              value={from}
              onChange={e => setFrom(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#DCE5DE] rounded-xl text-xs bg-[#FAFCFA] outline-none focus:border-[#245B45]"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-[11px] font-bold text-[#69796F] flex items-center gap-1">
              <CalendarDays size={12} /> To Date
            </span>
            <input
              type="date"
              value={to}
              onChange={e => setTo(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#DCE5DE] rounded-xl text-xs bg-[#FAFCFA] outline-none focus:border-[#245B45]"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-[11px] font-bold text-[#69796F]">
              Meal Category
            </span>
            <select
              value={mealType}
              onChange={e => setMealType(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#DCE5DE] rounded-xl text-xs bg-[#FAFCFA] outline-none"
            >
              <option value="all">All Meals</option>
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="snacks">Evening Snacks</option>
              <option value="dinner">Dinner</option>
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="text-[11px] font-bold text-[#69796F] flex items-center gap-1">
              <Utensils size={12} /> Dish
            </span>
            <select
              value={dish}
              onChange={e => setDish(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#DCE5DE] rounded-xl text-xs bg-[#FAFCFA] outline-none"
            >
              <option value="all">All Dishes</option>
              {dishes.map(d => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="text-[11px] font-bold text-[#69796F]">
              Rating
            </span>
            <select
              value={rating}
              onChange={e => setRating(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#DCE5DE] rounded-xl text-xs bg-[#FAFCFA] outline-none"
            >
              <option value="0">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </label>
        </div>
      </section>

      {/* KPI CARDS */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-['Manrope'] font-extrabold text-lg text-[#173D30]">
              Feedback Overview
            </h2>
            <p className="text-xs text-[#87958C] mt-1">
              Key satisfaction indicators
            </p>
          </div>

          <span className="text-[10px] font-bold tracking-wider text-[#245B45] bg-[#EAF3EC] px-3 py-1.5 rounded-full">
            LIVE ANALYTICS
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

          <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5 shadow-sm hover:shadow-md transition">
            <div className="flex justify-between items-start">
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 grid place-items-center">
                <MessageCircle size={20} />
              </div>
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-full">
                SUBMISSIONS
              </span>
            </div>

            <p className="text-xs text-[#75847A] mt-5">Total Feedback</p>
            <p className="font-['Manrope'] font-extrabold text-3xl text-[#173D30] mt-1">
              {loading ? "..." : analytics?.totalFeedback ?? 0}
            </p>
            <p className="text-[11px] text-[#9AA69E] mt-2">
              Student responses received
            </p>
          </div>

          <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5 shadow-sm hover:shadow-md transition">
            <div className="flex justify-between items-start">
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 grid place-items-center">
                <Star size={20} fill="currentColor" />
              </div>
              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded-full">
                OUT OF 5
              </span>
            </div>

            <p className="text-xs text-[#75847A] mt-5">Average Rating</p>
            <p className="font-['Manrope'] font-extrabold text-3xl text-[#173D30] mt-1">
              {loading ? "..." : averageRating ? averageRating.toFixed(1) : "—"}
              <span className="text-sm text-[#9AA69E] font-semibold"> / 5</span>
            </p>
            <p className="text-[11px] text-[#9AA69E] mt-2">
              Overall meal satisfaction
            </p>
          </div>

          <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5 shadow-sm hover:shadow-md transition">
            <div className="flex justify-between items-start">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 grid place-items-center">
                <ThumbsUp size={20} />
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">
                4–5 STARS
              </span>
            </div>

            <p className="text-xs text-[#75847A] mt-5">Positive Feedback</p>
            <p className="font-['Manrope'] font-extrabold text-3xl text-[#245B45] mt-1">
              {loading ? "..." : `${positive}%`}
            </p>
            <p className="text-[11px] text-[#9AA69E] mt-2">
              Positive student responses
            </p>
          </div>

          <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5 shadow-sm hover:shadow-md transition">
            <div className="flex justify-between items-start">
              <div className="w-11 h-11 rounded-xl bg-red-50 text-red-700 grid place-items-center">
                <ThumbsDown size={20} />
              </div>
              <span className="text-[10px] font-bold text-red-700 bg-red-50 px-2 py-1 rounded-full">
                1–2 STARS
              </span>
            </div>

            <p className="text-xs text-[#75847A] mt-5">Negative Feedback</p>
            <p className="font-['Manrope'] font-extrabold text-3xl text-red-700 mt-1">
              {loading ? "..." : `${negative}%`}
            </p>
            <p className="text-[11px] text-[#9AA69E] mt-2">
              Responses needing attention
            </p>
          </div>
        </div>
      </section>

      {/* CHARTS */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-['Manrope'] font-bold text-sm text-[#173D30]">
                Dish Performance
              </h3>
              <p className="text-[11px] text-[#89968D] mt-1">
                Average student rating by dish
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-[#EAF3EC] text-[#245B45] grid place-items-center">
              <Utensils size={17} />
            </div>
          </div>

          {analytics?.dishRatings?.length ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.dishRatings.slice(0, 8)}
                  layout="vertical"
                  margin={{ left: 15, right: 15 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#EEF2EE"
                  />
                  <XAxis
                    type="number"
                    domain={[0, 5]}
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="dishName"
                    width={110}
                    tick={{ fontSize: 10 }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #E2EAE3",
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="averageRating"
                    name="Average Rating"
                    fill={GREEN}
                    radius={[0, 7, 7, 0]}
                    barSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 grid place-items-center text-center">
              <div>
                <Utensils size={28} className="mx-auto text-[#A5B4A9]" />
                <p className="text-xs text-[#87958C] mt-3">
                  No dish rating data available.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-['Manrope'] font-bold text-sm text-[#173D30]">
                Satisfaction Trend
              </h3>
              <p className="text-[11px] text-[#89968D] mt-1">
                Rating changes over time
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 grid place-items-center">
              <TrendingUp size={17} />
            </div>
          </div>

          {analytics?.trends?.length ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={analytics.trends}
                  margin={{ left: -15, right: 10 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#EEF2EE"
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis
                    domain={[1, 5]}
                    tick={{ fontSize: 10 }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #E2EAE3",
                      fontSize: 12,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="averageRating"
                    name="Average Rating"
                    stroke={GREEN}
                    strokeWidth={3}
                    dot={{ r: 4, fill: GREEN }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 grid place-items-center text-center">
              <div>
                <TrendingUp size={28} className="mx-auto text-[#A5B4A9]" />
                <p className="text-xs text-[#87958C] mt-3">
                  No rating trend available.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* AI REPORT */}
      {report && (
        <section className="relative overflow-hidden bg-white border border-[#CBE0D0] rounded-2xl shadow-sm">

          <div className="bg-[#F0F7F1] border-b border-[#DCE9DE] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#245B45] text-white grid place-items-center">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h2 className="font-['Manrope'] font-extrabold text-lg text-[#173D30]">
                    {report.title || "Student Feedback Insights"}
                  </h2>
                  <p className="text-xs text-[#718078] mt-1">
                    Analysis of student preferences and feedback
                  </p>
                </div>
              </div>

              <span
                className={`text-[10px] font-bold px-3 py-2 rounded-full border ${modeBadge.cls}`}
              >
                {modeBadge.label}
              </span>
            </div>

            {report.executiveSummary && (
              <p className="text-sm text-[#40584A] mt-5 leading-relaxed">
                {report.executiveSummary}
              </p>
            )}
          </div>

          <div className="p-5 sm:p-6 space-y-5">

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs mb-4">
                  <ThumbsUp size={15} />
                  MOST LOVED DISHES
                </div>

                {report.mostLikedDishes?.length ? (
                  <ul className="space-y-3">
                    {report.mostLikedDishes.map((d: any) => (
                      <li key={d.dishName}>
                        <div className="flex justify-between gap-2 text-xs">
                          <b className="text-[#173D30]">{d.dishName}</b>
                          <span className="text-emerald-800 font-bold shrink-0">
                            {d.averageRating}/5
                          </span>
                        </div>
                        <p className="text-[10px] text-[#819087] mt-1">
                          {d.count} student ratings
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#819087]">
                    No data available yet.
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
                <div className="flex items-center gap-2 text-amber-800 font-bold text-xs mb-4">
                  <ThumbsDown size={15} />
                  NEEDS IMPROVEMENT
                </div>

                {report.mostDislikedDishes?.length ? (
                  <ul className="space-y-3">
                    {report.mostDislikedDishes.map((d: any) => (
                      <li key={d.dishName}>
                        <b className="text-xs text-[#173D30]">
                          {d.dishName}
                        </b>
                        <p className="text-[11px] text-[#8A7045] mt-1">
                          {d.reason}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#819087]">
                    No low-rated dishes identified.
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-red-100 bg-red-50/50 p-4">
                <div className="flex items-center gap-2 text-red-800 font-bold text-xs mb-4">
                  <AlertTriangle size={15} />
                  COMMON COMPLAINTS
                </div>

                {report.commonComplaints?.length ? (
                  <ul className="space-y-3">
                    {report.commonComplaints.map((c: any) => (
                      <li
                        key={c.label}
                        className="flex justify-between gap-2 text-xs"
                      >
                        <span className="text-[#4D5D54]">{c.label}</span>
                        <b className="text-red-800">{c.count}</b>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#819087]">
                    No recurring complaints.
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div className="rounded-xl border border-[#E2EAE3] p-4">
                <h3 className="text-xs font-bold text-[#173D30] mb-3">
                  STUDENT SUGGESTIONS
                </h3>

                {report.studentSuggestions?.length ? (
                  <ul className="space-y-2">
                    {report.studentSuggestions.map((s: string, i: number) => (
                      <li
                        key={i}
                        className="flex gap-2 text-xs text-[#53645A] leading-relaxed"
                      >
                        <MessageCircle
                          size={13}
                          className="text-[#245B45] shrink-0 mt-0.5"
                        />
                        {s}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#819087]">
                    No written suggestions available.
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-[#D4E6D8] bg-[#F0F7F1] p-4">
                <h3 className="text-xs font-bold text-[#173D30] mb-3">
                  ACTIONABLE RECOMMENDATIONS
                </h3>

                {report.aiRecommendations?.length ? (
                  <ul className="space-y-2">
                    {report.aiRecommendations.map((r: string, i: number) => (
                      <li
                        key={i}
                        className="flex gap-2 text-xs text-[#40584A] leading-relaxed"
                      >
                        <CheckCircle2
                          size={14}
                          className="text-[#245B45] shrink-0 mt-0.5"
                        />
                        {r}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#819087]">
                    No recommendations available.
                  </p>
                )}

                {report.dishesForReplacementReview?.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-[#D4E6D8]">
                    <p className="text-[11px] font-bold text-red-800">
                      Dishes requiring review
                    </p>
                    <p className="text-xs text-red-700 mt-1">
                      {report.dishesForReplacementReview
                        .map((d: any) => d.dishName)
                        .join(", ")}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {report.dataNotes?.length > 0 && (
              <p className="text-[10px] text-[#89968D] border-t border-[#EEF2EE] pt-3">
                {report.dataNotes.join(" · ")}
              </p>
            )}
          </div>
        </section>
      )}

      {/* FEEDBACK STREAM */}
      <section className="space-y-4">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#EAF3EC] text-[#245B45] grid place-items-center">
                <MessageCircle size={17} />
              </div>
              <h2 className="font-['Manrope'] font-extrabold text-lg text-[#173D30]">
                Student Feedback Stream
              </h2>
            </div>

            <p className="text-xs text-[#87958C] mt-2">
              Anonymous reviews submitted by students
            </p>
          </div>

          <div className="bg-white border border-[#E2EAE3] rounded-xl px-3 py-2 text-xs font-bold text-[#245B45]">
            {feedback.length} Responses
          </div>
        </div>

        {loading ? (
          <div className="bg-white border border-[#E2EAE3] rounded-2xl p-12 text-center">
            <RefreshCw size={25} className="mx-auto text-[#245B45] animate-spin" />
            <p className="text-xs text-[#87958C] mt-3">
              Loading student feedback...
            </p>
          </div>
        ) : feedback.length === 0 ? (
          <div className="bg-white border border-dashed border-[#CBD8CE] rounded-2xl p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#F0F7F1] text-[#245B45] grid place-items-center mx-auto">
              <MessageCircle size={25} />
            </div>
            <h3 className="font-['Manrope'] font-bold text-sm text-[#173D30] mt-4">
              No feedback found
            </h3>
            <p className="text-xs text-[#87958C] mt-2">
              Student responses will appear here when available.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {feedback.map(item => (
              <article
                key={item.id}
                className="bg-white border border-[#E2EAE3] rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-[#B7D8BF] transition"
              >
                <div className="flex items-start justify-between gap-3">

                  <div className="min-w-0">
                    <h3 className="font-['Manrope'] font-bold text-sm text-[#173D30] truncate">
                      {item.dishName || "Meal Feedback"}
                    </h3>

                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="text-[10px] font-bold uppercase bg-[#EAF3EC] text-[#245B45] px-2.5 py-1 rounded-full">
                        {item.mealType || "Meal"}
                      </span>

                      {item.isDemo && (
                        <span className="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full">
                          Demo Data
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-0.5 shrink-0">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star
                        key={s}
                        size={14}
                        fill={s <= item.rating ? "#F59E0B" : "none"}
                        color={s <= item.rating ? "#F59E0B" : "#D1D5DB"}
                      />
                    ))}
                  </div>
                </div>

                {item.comments && (
                  <div className="mt-4 bg-[#FAFCFA] border border-[#EEF2EE] rounded-xl p-3">
                    <p className="text-xs text-[#405047] leading-relaxed">
                      “{item.comments}”
                    </p>
                  </div>
                )}

                {item.quickTags?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {item.quickTags.map((tag: string) => (
                      <span
                        key={tag}
                        className="text-[10px] font-medium px-2.5 py-1 rounded-lg bg-[#FAF8F1] border border-[#E9E5D8] text-[#6C6858]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-[#EEF2EE]">
                  <span className="flex items-center gap-1.5 text-[10px] text-[#87958C]">
                    <Users size={12} />
                    Anonymous Student
                  </span>

                  <span className="text-[10px] text-[#87958C]">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString("en-IN")
                      : "Date unavailable"}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* FOOTER */}
      <div className="flex items-center justify-between border-t border-[#E2EAE3] pt-4">
        <p className="text-[10px] text-[#9AA69E]">
          NourishNet · Student Voice Intelligence
        </p>

        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          className="flex items-center gap-2 text-xs font-bold text-[#245B45] hover:underline disabled:opacity-50"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Refresh Data
          <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
}