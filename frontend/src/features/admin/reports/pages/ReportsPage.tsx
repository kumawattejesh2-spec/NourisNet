import { useEffect, useState } from "react";
import { Download, Printer, FileSpreadsheet, Star, Trash2, CloudSun, Sparkles, CalendarDays } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { apiRequest } from "../../../../api/client";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export function ReportsPage() {
  const [data, setData] = useState<any>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const qs = params.toString() ? `?${params.toString()}` : "";

    try {
      const res = await apiRequest<{ data: any }>(`/admin/reports/overview${qs}`);
      setData(res.data || null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [from, to]);

  const downloadCsv = async (reportType: "feedback" | "waste" | "dish-performance" | "recommendations") => {
    const params = new URLSearchParams({ reportType });
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    try {
      const response = await fetch(`${API_URL}/admin/reports/export?${params.toString()}`, {
        credentials: "include"
      });
      if (!response.ok) throw new Error("Failed to export CSV report");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nourishnet-${reportType}-report.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
    }
  };

  const fb = data?.studentFeedbackReport?.analytics;
  const wst = data?.foodWasteReport?.analytics;

  return (
    <div className="space-y-7">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#245B45]">CENTRAL ANALYTICS & EXPORTS</p>
          <h1 className="font-['Manrope'] font-extrabold text-2xl sm:text-3xl text-[#173D30] mt-1">
            Admin Reports & Analytics
          </h1>
          <p className="text-sm text-[#5F6F66] mt-1">
            Six unified operational reports backed by live mess records, with CSV and printable PDF exports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="px-3 py-2 border border-[#D4DFD6] rounded-xl text-xs bg-white" />
          <input type="date" value={to} onChange={e => setTo(e.target.value)} className="px-3 py-2 border border-[#D4DFD6] rounded-xl text-xs bg-white" />
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 bg-[#245B45] hover:bg-[#173D30] text-white text-xs font-semibold px-4 py-2.5 rounded-xl"
          >
            <Printer size={14} /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* Export Buttons Bar */}
      <div className="bg-white border border-[#E2EAE3] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-bold text-[#173D30] inline-flex items-center gap-2">
          <FileSpreadsheet size={16} className="text-[#245B45]" /> Download CSV Reports:
        </span>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => downloadCsv("dish-performance")} className="px-3 py-1.5 rounded-lg border border-[#D4DFD6] hover:bg-[#EAF3EC] text-xs font-semibold inline-flex items-center gap-1">
            <Download size={13} /> Dish Performance CSV
          </button>
          <button type="button" onClick={() => downloadCsv("feedback")} className="px-3 py-1.5 rounded-lg border border-[#D4DFD6] hover:bg-[#EAF3EC] text-xs font-semibold inline-flex items-center gap-1">
            <Download size={13} /> Student Feedback CSV
          </button>
          <button type="button" onClick={() => downloadCsv("waste")} className="px-3 py-1.5 rounded-lg border border-[#D4DFD6] hover:bg-[#EAF3EC] text-xs font-semibold inline-flex items-center gap-1">
            <Download size={13} /> Food Waste CSV
          </button>
          <button type="button" onClick={() => downloadCsv("recommendations")} className="px-3 py-1.5 rounded-lg border border-[#D4DFD6] hover:bg-[#EAF3EC] text-xs font-semibold inline-flex items-center gap-1">
            <Download size={13} /> AI History CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-white border border-[#E2EAE3] animate-pulse" />
      ) : (
        <>
          {/* 1. Feedback & 4. Food Waste & 5. Menu Performance & 3. Weather Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#245B45]">
                <span>1. STUDENT FEEDBACK REPORT</span>
                <Star size={15} />
              </div>
              <p className="font-['Manrope'] font-extrabold text-2xl text-[#173D30]">
                {fb?.averageRating ? `${fb.averageRating}/5` : "—"}
              </p>
              <p className="text-xs text-[#5F6F66]">
                {fb?.totalFeedback ?? 0} submissions · {fb?.positivePercentage ?? 0}% positive
              </p>
            </div>

            <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-red-700">
                <span>4. FOOD WASTE REPORT</span>
                <Trash2 size={15} />
              </div>
              <p className="font-['Manrope'] font-extrabold text-2xl text-[#173D30]">
                {wst?.totals?.discardedKg ?? 0} kg
              </p>
              <p className="text-xs text-[#5F6F66]">
                {wst?.totals?.estimatedWastePct ?? 0}% waste across {wst?.totalRecords ?? 0} log(s)
              </p>
            </div>

            <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#245B45]">
                <span>5. WEEKLY MENU PERFORMANCE</span>
                <CalendarDays size={15} />
              </div>
              <p className="font-['Manrope'] font-extrabold text-2xl text-[#173D30]">
                {data?.weeklyMenuPerformance?.publishedMeals ?? 0} Published
              </p>
              <p className="text-xs text-[#5F6F66]">
                {data?.weeklyMenuPerformance?.draftMeals ?? 0} draft(s) · {data?.weeklyMenuPerformance?.totalMeals ?? 0} total meals
              </p>
            </div>

            <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#245B45]">
                <span>3. WEATHER INTELLIGENCE</span>
                <CloudSun size={15} />
              </div>
              <p className="font-['Manrope'] font-extrabold text-lg text-[#173D30]">
                {data?.weatherIntelligenceReport?.available
                  ? `${Math.round(data.weatherIntelligenceReport.forecast.current.temperatureC)}°C Jaipur`
                  : "Unavailable"}
              </p>
              <p className="text-xs text-[#5F6F66] line-clamp-2">
                {data?.weatherIntelligenceReport?.headline}
              </p>
            </div>
          </div>

          {/* 2. Dish Performance Report Chart + Table */}
          <section className="bg-white border border-[#E2EAE3] rounded-2xl p-6 space-y-4">
            <h2 className="font-['Manrope'] font-bold text-lg text-[#173D30]">
              2. Dish Performance Report (Ratings vs Waste)
            </h2>
            {data?.dishPerformanceReport?.length ? (
              <>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.dishPerformanceReport}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2EE" />
                      <XAxis dataKey="dishName" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="avgRating" name="Avg Rating (1-5)" fill="#245B45" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="discardedKg" name="Discarded (kg)" fill="#DC2626" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#FAF8F1] border-b border-[#E2EAE3]">
                        <th className="p-3">Dish Name</th>
                        <th className="p-3">Avg Rating</th>
                        <th className="p-3">Ratings Count</th>
                        <th className="p-3">Prepared (kg eq)</th>
                        <th className="p-3">Discarded (kg eq)</th>
                        <th className="p-3">Waste %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0F4F0]">
                      {data.dishPerformanceReport.map((d: any) => (
                        <tr key={d.dishName}>
                          <td className="p-3 font-bold text-[#173D30]">{d.dishName}</td>
                          <td className="p-3">{d.avgRating !== null ? `${d.avgRating} / 5` : "—"}</td>
                          <td className="p-3">{d.ratingCount}</td>
                          <td className="p-3">{d.preparedKg}</td>
                          <td className="p-3 text-red-700 font-semibold">{d.discardedKg}</td>
                          <td className="p-3">{d.wastePct}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <p className="text-xs text-[#5F6F66]">No dish performance records for the selected date range.</p>
            )}
          </section>

          {/* 6. AI Recommendations History */}
          <section className="bg-white border border-[#E2EAE3] rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles size={17} className="text-[#245B45]" />
              <h2 className="font-['Manrope'] font-bold text-lg text-[#173D30]">6. AI Recommendations History</h2>
            </div>
            {data?.aiRecommendationsHistory?.length ? (
              <div className="divide-y divide-[#F0F4F0] text-xs">
                {data.aiRecommendationsHistory.map((r: any) => (
                  <div key={r.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <b className="text-[#173D30]">{r.title}</b>
                      <p className="text-[#5F6F66]">{r.summary}</p>
                      {r.adminNote && <p className="text-[#245B45] mt-0.5">Admin note: {r.adminNote}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F1] border border-[#E2EAE3]">{r.serviceDate}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3EC] text-[#173D30] font-bold uppercase">{r.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#5F6F66]">No AI recommendation decisions logged yet.</p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
