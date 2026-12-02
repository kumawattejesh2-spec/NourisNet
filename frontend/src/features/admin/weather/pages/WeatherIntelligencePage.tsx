import { useEffect, useState } from "react";
import { CloudSun, ThermometerSun, CloudRain, Snowflake, RefreshCw, Check, X, Edit3 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { apiRequest } from "../../../../api/client";
import { useToast } from "../../../../app/ToastContext";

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
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#245B45]">JAIPUR 7-DAY FORECAST · OPEN-METEO</p>
          <h1 className="font-['Manrope'] font-extrabold text-2xl sm:text-3xl text-[#173D30] mt-1">
            Weather Intelligence
          </h1>
          <p className="text-sm text-[#5F6F66] mt-1">
            Real 7-day forecast for JK Lakshmipat University, Jaipur paired with meal-planning suggestions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadInsights(true)}
          disabled={loading}
          className="inline-flex items-center gap-2 bg-white border border-[#D4DFD6] hover:bg-[#EAF3EC] text-[#173D30] text-xs font-semibold px-4 py-2.5 rounded-xl transition self-start"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh Live Forecast
        </button>
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-white border border-[#E2EAE3] animate-pulse" />
      ) : !insights?.available ? (
        <div className="bg-white border border-dashed border-[#CBD8CE] rounded-2xl p-10 text-center space-y-2">
          <CloudSun size={30} className="mx-auto text-[#7B8E82]" />
          <h3 className="font-bold text-base text-[#173D30]">{insights?.headline || "Forecast Unavailable"}</h3>
          <p className="text-sm text-[#5F6F66]">{insights?.potentialImpact}</p>
        </div>
      ) : (
        <>
          {/* Alerts Row */}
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
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs text-emerald-900 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <Snowflake size={15} /> COOL MORNINGS/NIGHTS ({insights.coolAlerts.length} day(s))
                  </div>
                  <p>{insights.coolAlerts[0].message}</p>
                </div>
              )}
            </div>
          )}

          {/* 7-Day Temperature & Rain Chart */}
          <div className="bg-white border border-[#E2EAE3] rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-['Manrope'] font-bold text-base text-[#173D30]">7-Day Temperature & Rain Forecast</h2>
                <p className="text-xs text-[#5F6F66]">
                  Source: Open-Meteo ({insights.forecast.source}) · Updated{" "}
                  {new Date(insights.forecast.fetchedAt).toLocaleString()}
                </p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#EAF3EC] text-[#245B45]">
                Now: {Math.round(insights.forecast.current.temperatureC)}°C · {insights.forecast.current.condition}
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2EE" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="maxC" name="Max Temp (°C)" stroke="#D97706" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="minC" name="Min Temp (°C)" stroke="#245B45" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="rainPct" name="Rain Prob (%)" stroke="#0284C7" strokeDasharray="4 4" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 7 Daily Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {daily.map((d: any) => (
              <div key={d.date} className="bg-white border border-[#E2EAE3] rounded-2xl p-3.5 text-center space-y-1.5">
                <p className="text-xs font-bold text-[#173D30]">
                  {new Date(`${d.date}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric" })}
                </p>
                <p className="text-[11px] text-[#5F6F66]">{d.condition}</p>
                <p className="font-['Manrope'] font-extrabold text-base text-[#245B45]">
                  {d.tempMaxC}° <span className="text-xs font-medium text-[#7A8A80]">/ {d.tempMinC}°</span>
                </p>
                <p className="text-[10px] text-sky-700 font-semibold">Rain {d.precipitationProbability}%</p>
              </div>
            ))}
          </div>

          {/* Weekly Weather & Menu Intelligence Report + Admin Decision */}
          <section className="bg-white border border-[#CBE0D0] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#245B45]">WEEKLY WEATHER & MENU INTELLIGENCE</p>
                <h2 className="font-['Manrope'] font-bold text-xl text-[#173D30] mt-0.5">{insights.headline}</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#EAF3EC] text-[#173D30]">
                  {insights.analysisMode === "ai-generated"
                    ? `AI-Generated (${insights.modelName})`
                    : "Rule-Based Weather Analysis"}
                </span>
                {insights.recommendationRecord?.status && (
                  <span className="text-[11px] font-bold uppercase px-3 py-1 rounded-full bg-slate-100 text-slate-800">
                    Decision: {insights.recommendationRecord.status}
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm text-[#4D5D54]">{insights.potentialImpact}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(insights.suggestions || []).map((s: any, idx: number) => (
                <div key={s.id} className="rounded-xl bg-[#FAF8F1] border border-[#E2EAE3] p-4 space-y-1">
                  <p className="text-xs font-bold text-[#173D30]">
                    {idx + 1}. {s.text}
                  </p>
                  <p className="text-[11px] text-[#5F6F66]">{s.reason}</p>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#EEF2EE] space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#26352D]">Administrator Decision Note (optional)</span>
                <input
                  type="text"
                  value={adminNote}
                  onChange={e => setAdminNote(e.target.value)}
                  placeholder="e.g. Approved raita & nimbu pani addition for Wed-Fri lunches"
                  className="w-full px-3.5 py-2 border border-[#D4DFD6] rounded-xl text-xs"
                />
              </label>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => handleDecision("accepted")}
                  className="inline-flex items-center gap-1.5 bg-[#245B45] hover:bg-[#173D30] text-white text-xs font-semibold px-4 py-2 rounded-xl"
                >
                  <Check size={14} /> Accept Recommendation
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision("modified")}
                  className="inline-flex items-center gap-1.5 bg-white border border-[#D4DFD6] hover:bg-[#FAF8F1] text-[#173D30] text-xs font-semibold px-4 py-2 rounded-xl"
                >
                  <Edit3 size={14} /> Modify Recommendation
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision("rejected")}
                  className="inline-flex items-center gap-1.5 bg-white border border-red-200 hover:bg-red-50 text-red-700 text-xs font-semibold px-4 py-2 rounded-xl"
                >
                  <X size={14} /> Reject Recommendation
                </button>
              </div>
              <p className="text-[11px] text-[#6B7B71]">{insights.disclaimer}</p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
