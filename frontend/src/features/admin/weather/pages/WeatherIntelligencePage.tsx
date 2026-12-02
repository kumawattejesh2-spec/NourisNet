import { useEffect, useState } from "react";
import { CloudSun, ThermometerSun, CloudRain, Snowflake, RefreshCw, Check, X, Edit3 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { apiRequest } from "../../../../api/client";
import { useToast } from "../../../../app/ToastContext";
import { PageTransition, NourishLoader } from "../../../../components/motion/MotionPrimitives";

export function WeatherIntelligencePage() {
  const { showToast } = useToast();
  const [insights, setInsights] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [adminNote, setAdminNote] = useState("");

  const loadInsights = async (refresh = false) => {
    setLoading(true);
    try {
      if (refresh) {
        await apiRequest("/admin/weather/forecast?refresh=true");
      }
      const res = await apiRequest<{ data: any }>("/admin/weather/insights");
      setInsights(res.data || null);
      if (res.data?.recommendationRecord?.adminNote) {
        setAdminNote(res.data.recommendationRecord.adminNote);
      }
    } catch (e: any) {
      showToast(e?.message || "Failed to load Jaipur weather intelligence", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInsights(false);
  }, []);

  const handleDecision = async (decision: "accepted" | "rejected" | "modified") => {
    const recId = insights?.recommendationRecord?.id;
    if (!recId) return;
    try {
      await apiRequest(`/admin/recommendations/${recId}/decision`, {
        method: "PATCH",
        body: JSON.stringify({ decision, adminNote })
      });
      showToast(`Weather recommendation marked as ${decision}.`, "success");
      loadInsights(false);
    } catch (err: any) {
      showToast(err?.message || "Failed to save decision", "error");
    }
  };

  const daily = insights?.forecast?.daily || [];
  const chartData = daily.map((d: any) => ({
    day: new Date(`${d.date}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric" }),
    maxC: d.tempMaxC,
    minC: d.tempMinC,
    rainPct: d.precipitationProbability
  }));

  return (
    <PageTransition className="space-y-7 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">
            JAIPUR 7-DAY FORECAST · OPEN-METEO
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#101713] mt-1">
            Weather Intelligence
          </h1>
          <p className="text-sm text-[#46544C] mt-1">
            Real 7-day forecast for JK Lakshmipat University, Jaipur paired with meal-planning suggestions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadInsights(true)}
          disabled={loading}
          className="inline-flex items-center gap-2 bg-white border border-[#DFE5DE] hover:bg-[#ECEFE9] text-[#123B2A] text-xs font-semibold px-4 py-2.5 rounded-full transition self-start"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh Live Forecast
        </button>
      </div>

      {loading ? (
        <NourishLoader label="Fetching Jaipur weather intelligence..." />
      ) : !insights?.available ? (
        <div className="bg-white border border-dashed border-[#CBD6CC] rounded-2xl p-10 text-center space-y-2">
          <CloudSun size={30} className="mx-auto text-[#6C7B72]" />
          <h3 className="font-bold text-base text-[#101713]">{insights?.headline || "Forecast Unavailable"}</h3>
          <p className="text-sm text-[#46544C]">{insights?.potentialImpact}</p>
        </div>
      ) : (
        <>
          {(insights.heatAlerts?.length > 0 || insights.rainAlerts?.length > 0 || insights.coolAlerts?.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {insights.heatAlerts?.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <ThermometerSun size={15} /> HEAT ADVISORY ({insights.heatAlerts.length} day(s))
                  </div>
                  <p>{insights.heatAlerts[0].message}</p>
                </div>
              )}
              {insights.rainAlerts?.length > 0 && (
                <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 text-xs text-sky-900 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <CloudRain size={15} /> RAIN CHANCE ({insights.rainAlerts.length} day(s))
                  </div>
                  <p>{insights.rainAlerts[0].message}</p>
                </div>
              )}
              {insights.coolAlerts?.length > 0 && (
                <div className="bg-[#B8E6C8]/30 border border-[#16865A]/25 rounded-2xl p-4 text-xs text-[#123B2A] space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <Snowflake size={15} /> COOL MORNINGS/NIGHTS ({insights.coolAlerts.length} day(s))
                  </div>
                  <p>{insights.coolAlerts[0].message}</p>
                </div>
              )}
            </div>
          )}

          {/* 7-Day Temperature & Rain Chart */}
          <div className="bg-white border border-[#DFE5DE] rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display font-bold text-base text-[#101713]">7-Day Temperature & Rain Forecast</h2>
                <p className="text-xs text-[#6C7B72]">
                  Source: Open-Meteo ({insights.forecast.source}) · Updated{" "}
                  {new Date(insights.forecast.fetchedAt).toLocaleString()}
                </p>
              </div>
              <span className="font-mono text-xs font-semibold px-3 py-1 rounded-full bg-[#ECEFE9] text-[#123B2A] tabular-nums">
                Now: {Math.round(insights.forecast.current.temperatureC)}°C · {insights.forecast.current.condition}
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ECEFE9" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#6C7B72" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#6C7B72" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #DFE5DE",
                      fontSize: 12
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="maxC" name="Max Temp (°C)" stroke="#D6B36A" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="minC" name="Min Temp (°C)" stroke="#123B2A" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="rainPct" name="Rain Prob (%)" stroke="#16865A" strokeDasharray="4 4" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 7 Daily Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {daily.map((d: any) => (
              <div key={d.date} className="bg-white border border-[#DFE5DE] rounded-2xl p-3.5 text-center space-y-1.5">
                <p className="text-xs font-bold text-[#101713]">
                  {new Date(`${d.date}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric" })}
                </p>
                <p className="text-[11px] text-[#6C7B72]">{d.condition}</p>
                <p className="font-display font-bold text-base text-[#123B2A] tabular-nums">
                  {d.tempMaxC}° <span className="text-xs font-medium text-[#6C7B72]">/ {d.tempMinC}°</span>
                </p>
                <p className="font-mono text-[10px] text-[#16865A] font-semibold">Rain {d.precipitationProbability}%</p>
              </div>
            ))}
          </div>

          {/* Weekly Weather & Menu Intelligence Report */}
          <section className="bg-white border border-[#DFE5DE] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">
                  WEEKLY WEATHER & MENU INTELLIGENCE
                </p>
                <h2 className="font-display font-bold text-xl text-[#101713] mt-0.5">{insights.headline}</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold px-3 py-1 rounded-full bg-[#ECEFE9] text-[#123B2A]">
                  {insights.analysisMode === "ai-generated"
                    ? `AI-Generated (${insights.modelName})`
                    : "Rule-Based Weather Analysis"}
                </span>
                {insights.recommendationRecord?.status && (
                  <span className="font-mono text-[11px] font-semibold uppercase px-3 py-1 rounded-full bg-[#F7F8F3] border border-[#DFE5DE] text-[#101713]">
                    Decision: {insights.recommendationRecord.status}
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm text-[#46544C]">{insights.potentialImpact}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(insights.suggestions || []).map((s: any, idx: number) => (
                <div key={s.id} className="rounded-xl bg-[#F7F8F3] border border-[#DFE5DE] p-4 space-y-1">
                  <p className="text-xs font-bold text-[#101713]">
                    {idx + 1}. {s.text}
                  </p>
                  <p className="text-[11px] text-[#46544C]">{s.reason}</p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#ECEFE9] space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#101713]">Administrator Decision Note (optional)</span>
                <input
                  type="text"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="e.g. Approved raita & nimbu pani addition for Wed-Fri lunches"
                  className="w-full px-3.5 py-2 border border-[#DFE5DE] rounded-xl text-xs bg-[#F7F8F3]/60 focus:bg-white focus:outline-none focus:border-[#16865A]"
                />
              </label>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => handleDecision("accepted")}
                  className="inline-flex items-center gap-1.5 bg-[#123B2A] hover:bg-[#16865A] text-white text-xs font-semibold px-4 py-2 rounded-full transition"
                >
                  <Check size={14} /> Accept Recommendation
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision("modified")}
                  className="inline-flex items-center gap-1.5 bg-white border border-[#DFE5DE] hover:bg-[#ECEFE9] text-[#101713] text-xs font-semibold px-4 py-2 rounded-full transition"
                >
                  <Edit3 size={14} /> Modify Recommendation
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision("rejected")}
                  className="inline-flex items-center gap-1.5 bg-white border border-red-200 hover:bg-red-50 text-red-700 text-xs font-semibold px-4 py-2 rounded-full transition"
                >
                  <X size={14} /> Reject Recommendation
                </button>
              </div>
              <p className="text-[11px] text-[#6C7B72]">{insights.disclaimer}</p>
            </div>
          </section>
        </>
      )}
    </PageTransition>
  );
}
