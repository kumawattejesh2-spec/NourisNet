import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Utensils,
  MessageSquareHeart,
  Star,
  ThumbsUp,
  ThumbsDown,
  Trash2,
  CloudSun,
  ClipboardCheck,
  Sparkles,
  ArrowRight,
  TrendingDown,
  AlertTriangle,
  RefreshCw,
  Package,
  Activity,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { PageHeader } from "../../../../components/shared/PageHeader";
import { StatCard } from "../../../../components/shared/StatCard";
import { apiRequest } from "../../../../api/client";
import {
  PageTransition,
  NourishLoader,
} from "../../../../components/motion/MotionPrimitives";

const panel =
  "bg-white border border-[#DFE5DE] rounded-2xl shadow-[0_1px_2px_rgba(16,23,19,0.03),0_8px_24px_rgba(18,59,42,0.03)]";

const linkStyle =
  "inline-flex items-center gap-1.5 text-xs font-semibold text-[#16865A] hover:text-[#123B2A] transition-colors";

export function AdminOverviewPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadDashboard = useCallback(() => {
    setLoading(true);
    setError(false);

    apiRequest<{ data: any }>("/admin/analytics")
      .then((res) => {
        setData(res.data);
        setLastUpdated(new Date());
      })
      .catch(() => {
        setError(true);
        setData(null);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const ov = data?.overview;

  return (
    <PageTransition className="space-y-8 pb-8">
      {/* PAGE HEADER */}
      <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-4">
        <PageHeader
          eyebrow="MESS OPERATIONS · JKLU JAIPUR"
          title="Mess Operations Dashboard"
          description="Monitor dining performance, student satisfaction, food wastage and inventory."
          action={
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-2 text-xs text-[#6C7B72] px-3 py-2 rounded-full bg-white border border-[#DFE5DE]">
                <span className="w-2 h-2 rounded-full bg-[#16865A] animate-pulse" />
                {lastUpdated
                  ? `Updated ${lastUpdated.toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}`
                  : "Waiting for data"}
              </div>

              <button
                onClick={loadDashboard}
                disabled={loading}
                className="flex items-center gap-2 border border-[#DFE5DE] bg-white hover:bg-[#ECEFE9] px-3.5 py-2 rounded-full text-xs font-semibold text-[#123B2A] transition"
              >
                <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
                Refresh
              </button>

              <Link
                to="/admin/recommendations"
                className="inline-flex items-center gap-2 bg-[#123B2A] hover:bg-[#16865A] text-white text-xs font-semibold px-4 py-2.5 rounded-full transition-all shadow-sm"
              >
                <Sparkles size={14} className="text-[#B8E6C8]" />
                Review AI Insights
                <ArrowRight size={13} />
              </Link>
            </div>
          }
        />
      </div>

      {/* LOADING / ERROR */}
      {loading ? (
        <NourishLoader label="Loading mess operations analytics..." />
      ) : error ? (
        <div className={`${panel} p-10 text-center`}>
          <AlertTriangle size={32} className="mx-auto text-amber-500 mb-3" />
          <h3 className="font-display text-lg font-bold text-[#101713]">
            Unable to load dashboard
          </h3>
          <p className="text-sm text-[#46544C] mt-1.5">
            The analytics service could not be reached. Please try again.
          </p>
          <button
            onClick={loadDashboard}
            className="mt-5 bg-[#123B2A] hover:bg-[#16865A] text-white px-5 py-2.5 rounded-full text-xs font-semibold transition"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* KPI SECTION */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#6C7B72] uppercase">
                  Performance Overview
                </p>
                <h2 className="font-display text-lg font-bold text-[#101713] mt-0.5">
                  Key Operations Metrics
                </h2>
              </div>

              <span className="font-mono text-[11px] text-[#46544C] bg-[#ECEFE9] px-3 py-1 rounded-full">
                Demo Dataset · {ov?.totalDemoStudents ?? 0} Demo Students
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                label="Total Feedback Received"
                value={ov?.totalFeedback ?? 0}
                note={`${ov?.liveFeedbackCount ?? 0} live · ${ov?.demoFeedbackCount ?? 0} demo`}
                icon={MessageSquareHeart}
              />

              <StatCard
                label="Average Food Rating"
                value={
                  ov?.averageSatisfaction !== null &&
                  ov?.averageSatisfaction !== undefined
                    ? `${ov.averageSatisfaction} / 5`
                    : "No ratings"
                }
                note={
                  ov?.totalFeedback
                    ? `${ov.positivePercentage ?? 0}% positive ratings`
                    : "Waiting for student ratings"
                }
                icon={Star}
              />

              <StatCard
                label="Estimated Food Waste"
                value={`${ov?.totalWastedKg ?? 0} kg`}
                note={`${ov?.estimatedWastePct ?? 0}% of ${ov?.totalPreparedKg ?? 0} kg prepared`}
                icon={Trash2}
              />

              <StatCard
                label="Pending Menu Decisions"
                value={ov?.pendingMenuDecisions ?? 0}
                note={`${ov?.activeLowStockItems ?? 0} low-stock alerts`}
                icon={ClipboardCheck}
              />
            </div>
          </section>

          {/* INSIGHTS SECTION */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`${panel} p-5`}>
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] font-semibold tracking-wider text-[#16865A]">
                  MOST LIKED DISH
                </span>
                <div className="w-9 h-9 rounded-xl bg-[#B8E6C8]/35 text-[#123B2A] grid place-items-center">
                  <ThumbsUp size={16} />
                </div>
              </div>

              {ov?.mostLikedDish ? (
                <>
                  <h3 className="font-display text-xl font-bold text-[#101713]">
                    {ov.mostLikedDish.dishName}
                  </h3>
                  <p className="text-xs text-[#46544C] mt-1.5 tabular-nums">
                    Rated <b className="text-[#101713]">{ov.mostLikedDish.averageRating}/5</b> across{" "}
                    {ov.mostLikedDish.count} submissions
                  </p>
                </>
              ) : (
                <p className="text-sm text-[#6C7B72]">No dish-level ratings available yet.</p>
              )}
            </div>

            <div className={`${panel} p-5`}>
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] font-semibold tracking-wider text-[#7A5D21]">
                  NEEDS ATTENTION
                </span>
                <div className="w-9 h-9 rounded-xl bg-[#D6B36A]/20 text-[#7A5D21] grid place-items-center">
                  <ThumbsDown size={16} />
                </div>
              </div>

              {ov?.mostDislikedDish ? (
                <>
                  <h3 className="font-display text-xl font-bold text-[#101713]">
                    {ov.mostDislikedDish.dishName}
                  </h3>
                  <p className="text-xs text-[#46544C] mt-1.5 tabular-nums">
                    Rated <b className="text-[#101713]">{ov.mostDislikedDish.averageRating}/5</b> ·{" "}
                    {ov.mostDislikedDish.negativeCount} low ratings
                  </p>
                </>
              ) : (
                <p className="text-sm text-[#6C7B72]">No dish-level concerns detected yet.</p>
              )}
            </div>

            <div className="bg-[#101713] text-[#F7F8F3] border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] font-semibold tracking-wider text-[#B8E6C8]">
                  JAIPUR WEATHER
                </span>
                <div className="w-9 h-9 rounded-xl bg-white/10 text-[#D6B36A] grid place-items-center">
                  <CloudSun size={16} />
                </div>
              </div>

              {data?.weatherSummary?.available && data.weatherSummary.current ? (
                <>
                  <div>
                    <h3 className="font-display text-xl font-bold text-white tabular-nums">
                      {Math.round(data.weatherSummary.current.temperatureC)}°C ·{" "}
                      {data.weatherSummary.current.condition}
                    </h3>
                    <p className="text-xs text-[#9FB0A5] mt-1.5">{data.weatherSummary.headline}</p>
                  </div>

                  <Link
                    to="/admin/weather"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8E6C8] hover:text-white mt-4 transition-colors"
                  >
                    Weather Intelligence <ArrowRight size={13} />
                  </Link>
                </>
              ) : (
                <p className="text-sm text-[#9FB0A5]">Weather information is temporarily unavailable.</p>
              )}
            </div>
          </section>

          {/* ANALYTICS + MENU */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* WASTE CHART */}
            <div className={`${panel} xl:col-span-7 p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#ECEFE9] text-[#123B2A] grid place-items-center">
                      <TrendingDown size={16} />
                    </div>
                    <h3 className="font-display font-bold text-base text-[#101713]">
                      Food Waste Analytics
                    </h3>
                  </div>
                  <p className="text-xs text-[#6C7B72] mt-1.5">
                    Daily discarded food quantity in kilograms
                  </p>
                </div>

                <Link to="/admin/wastage" className={linkStyle}>
                  View Reports <ArrowRight size={13} />
                </Link>
              </div>

              {data?.wasteTrends?.length ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.wasteTrends}
                      margin={{ top: 10, right: 5, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ECEFE9" />
                      <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: "#6C7B72" }}
                        dy={10}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: "#6C7B72" }}
                      />
                      <Tooltip
                        cursor={{ fill: "#F7F8F3" }}
                        contentStyle={{
                          borderRadius: 12,
                          border: "1px solid #DFE5DE",
                          backgroundColor: "#FFFFFF",
                          boxShadow: "0 12px 32px rgba(16,23,19,0.08)",
                          fontSize: 12,
                        }}
                      />
                      <Bar
                        dataKey="wastedKg"
                        name="Discarded (kg)"
                        fill="#123B2A"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={42}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-56 flex flex-col items-center justify-center border border-dashed border-[#CBD6CC] rounded-xl">
                  <Activity size={26} className="text-[#6C7B72] mb-2.5" />
                  <p className="text-sm font-semibold text-[#101713]">No waste records yet</p>
                  <p className="text-xs text-[#6C7B72] mt-1">Add waste logs to generate analytics.</p>
                  <Link to="/admin/wastage" className={`${linkStyle} mt-4`}>
                    Add Waste Record <ArrowRight size={13} />
                  </Link>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 mt-5">
                <div className="rounded-xl bg-[#F7F8F3] border border-[#ECEFE9] p-4">
                  <p className="text-xs text-[#6C7B72]">Total Prepared</p>
                  <h3 className="font-display text-xl font-bold text-[#101713] mt-1 tabular-nums">
                    {ov?.totalPreparedKg ?? 0} kg
                  </h3>
                </div>

                <div className="rounded-xl bg-[#F7F8F3] border border-[#ECEFE9] p-4">
                  <p className="text-xs text-[#6C7B72]">Estimated Waste</p>
                  <h3 className="font-display text-xl font-bold text-[#101713] mt-1 tabular-nums">
                    {ov?.totalWastedKg ?? 0} kg
                  </h3>
                </div>
              </div>
            </div>

            {/* TODAY'S MENU */}
            <div className={`${panel} xl:col-span-5 p-6`}>
              <div className="flex items-center justify-between gap-2 mb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#ECEFE9] text-[#123B2A] grid place-items-center">
                      <Utensils size={16} />
                    </div>
                    <h3 className="font-display font-bold text-base text-[#101713]">
                      Today's Published Menu
                    </h3>
                  </div>
                  <p className="text-xs text-[#6C7B72] mt-1.5">Meals scheduled for today</p>
                </div>

                <Link to="/admin/menu" className={linkStyle}>
                  Edit <ArrowRight size={13} />
                </Link>
              </div>

              {data?.todayMeals?.length ? (
                <div className="space-y-3">
                  {data.todayMeals.map((meal: any) => (
                    <div
                      key={meal.id}
                      className="rounded-xl bg-[#F7F8F3] border border-[#DFE5DE] p-4 hover:border-[#CBD6CC] transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-mono text-[10px] font-semibold text-[#16865A] uppercase tracking-wider">
                          {meal.mealType === "snacks" ? "Evening Snacks" : meal.mealType}
                        </span>
                        <span className="font-mono text-[11px] text-[#6C7B72]">{meal.timing}</span>
                      </div>

                      <p className="text-sm font-medium text-[#101713] leading-relaxed">
                        {(meal.dishes || []).map((dish: any) => dish.dishName).join(" · ") || "No dishes added"}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-48 flex flex-col items-center justify-center border border-dashed border-[#CBD6CC] rounded-xl">
                  <Utensils size={26} className="text-[#6C7B72] mb-2.5" />
                  <p className="text-sm font-semibold text-[#101713]">No published meals</p>
                  <p className="text-xs text-[#6C7B72] mt-1">Today's menu hasn't been published yet.</p>
                  <Link to="/admin/menu" className={`${linkStyle} mt-4`}>
                    Manage Menu <ArrowRight size={13} />
                  </Link>
                </div>
              )}

              {data?.lowStockItems?.length > 0 && (
                <div className="mt-4 rounded-xl bg-amber-50/80 border border-amber-200 p-4">
                  <div className="flex items-center gap-2 text-amber-900 mb-1.5">
                    <AlertTriangle size={15} />
                    <b className="text-xs">Low Stock Alert</b>
                  </div>

                  <p className="text-xs text-amber-900/90 leading-relaxed">
                    {data.lowStockItems.map((item: any) => `${item.name} (${item.quantity} ${item.unit})`).join(", ")}
                  </p>

                  <Link to="/admin/inventory" className="inline-flex items-center gap-1 text-xs font-bold text-amber-900 mt-2.5 hover:underline">
                    Manage Inventory <ArrowRight size={12} />
                  </Link>
                </div>
              )}
            </div>
          </section>

          {/* AI INSIGHTS */}
          <section className={`${panel} p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#ECEFE9] text-[#123B2A] grid place-items-center">
                    <Sparkles size={16} />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#101713]">
                    Important Insights & Pending Decisions
                  </h3>
                </div>
                <p className="text-xs text-[#6C7B72] mt-1.5">
                  Signals based on currently available operational data
                </p>
              </div>

              <Link to="/admin/recommendations" className={linkStyle}>
                Explore Recommendations <ArrowRight size={13} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#F7F8F3] border border-[#DFE5DE] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <MessageSquareHeart size={16} className="text-[#16865A]" />
                    <span className="font-mono text-[10px] font-semibold tracking-wider text-[#16865A]">
                      FEEDBACK SIGNAL
                    </span>
                  </div>
                  <p className="text-sm text-[#46544C] leading-relaxed">
                    {ov?.mostDislikedDish && ov.mostDislikedDish.averageRating < 3.5
                      ? `${ov.mostDislikedDish.dishName} is averaging ${ov.mostDislikedDish.averageRating}/5. Review student feedback before the next menu rotation.`
                      : "No major negative dish-rating signal is currently available. Review student feedback for more insights."}
                  </p>
                </div>
                <Link to="/admin/feedback" className={`${linkStyle} mt-4`}>
                  Review Feedback <ArrowRight size={13} />
                </Link>
              </div>

              <div className="rounded-xl bg-[#F7F8F3] border border-[#DFE5DE] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Trash2 size={16} className="text-[#7A5D21]" />
                    <span className="font-mono text-[10px] font-semibold tracking-wider text-[#7A5D21]">
                      WASTE SIGNAL
                    </span>
                  </div>
                  <p className="text-sm text-[#46544C] leading-relaxed">
                    {data?.dishWastage?.[0]
                      ? `Highest recorded discard is ${data.dishWastage[0].dishName} (${data.dishWastage[0].discardedKg} kg, ${data.dishWastage[0].wastePct}%).`
                      : "No dish-wise waste data is available. Log meal leftovers to unlock preparation insights."}
                  </p>
                </div>
                <Link to="/admin/wastage" className={`${linkStyle} mt-4`}>
                  Review Waste <ArrowRight size={13} />
                </Link>
              </div>

              <div className="rounded-xl bg-[#F7F8F3] border border-[#DFE5DE] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <ClipboardCheck size={16} className="text-[#123B2A]" />
                    <span className="font-mono text-[10px] font-semibold tracking-wider text-[#123B2A]">
                      APPROVAL REQUIRED
                    </span>
                  </div>
                  <p className="text-sm text-[#46544C] leading-relaxed">
                    {data?.pendingDecisions?.length
                      ? `${data.pendingDecisions.length} recommendation(s) are waiting for admin approval. Menu changes require human approval.`
                      : "No pending recommendations are currently available for approval."}
                  </p>
                </div>
                <Link to="/admin/recommendations" className={`${linkStyle} mt-4`}>
                  Review Decisions <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </section>

          {/* QUICK NAVIGATION */}
          <section>
            <div className="mb-4">
              <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#6C7B72] uppercase">
                Manage Your Operations
              </p>
              <h2 className="font-display text-lg font-bold text-[#101713] mt-0.5">Quick Access</h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { title: "Menu Management", description: "Create and publish meals", icon: Utensils, to: "/admin/menu" },
                { title: "Inventory", description: "Monitor ingredient stock", icon: Package, to: "/admin/inventory" },
                { title: "Student Feedback", description: "Understand student ratings", icon: MessageSquareHeart, to: "/admin/feedback" },
                { title: "Food Wastage", description: "Track discarded food", icon: Trash2, to: "/admin/wastage" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.title}
                    to={item.to}
                    className={`${panel} p-5 hover:border-[#16865A]/40 hover:shadow-md transition-all group`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#ECEFE9] flex items-center justify-center text-[#123B2A] mb-4 group-hover:bg-[#123B2A] group-hover:text-[#B8E6C8] transition-colors">
                      <Icon size={18} />
                    </div>
                    <h3 className="font-display text-sm font-bold text-[#101713]">{item.title}</h3>
                    <p className="text-xs text-[#6C7B72] mt-1">{item.description}</p>
                    <div className="flex justify-end mt-3 text-[#16865A]">
                      <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#DFE5DE]">
        <p className="text-[11px] text-[#6C7B72]">NourishNet · Smart Mess Management System</p>
        <p className="text-[11px] text-[#6C7B72]">Data shown is based on available system records.</p>
      </div>
    </PageTransition>
  );
}
