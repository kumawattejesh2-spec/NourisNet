import { useEffect, useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { apiRequest } from "../../../../api/client";

export function AnalyticsPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    apiRequest<{ data: any }>("/admin/analytics")
      .then(res => setData(res.data || null))
      .catch(() => setData(null));
  }, []);

  const ov = data?.overview;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#245B45]">CAMPUS INTELLIGENCE</p>
        <h1 className="font-['Manrope'] font-extrabold text-2xl sm:text-3xl text-[#173D30] mt-1">
          Mess Operational Analytics
        </h1>
        <p className="text-sm text-[#5F6F66] mt-1">
          Computed strictly from stored student ratings, food waste logs, and inventory records.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5">
          <span className="text-xs text-[#5F6F66] font-semibold">Average Satisfaction</span>
          <h2 className="font-['Manrope'] font-extrabold text-2xl text-[#245B45] mt-1">
            {ov?.averageSatisfaction !== null && ov?.averageSatisfaction !== undefined ? `${ov.averageSatisfaction} / 5` : "No ratings yet"}
          </h2>
          <small className="text-xs text-[#5F6F66]">{ov?.totalFeedback ?? 0} stored submission(s)</small>
        </div>

        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5">
          <span className="text-xs text-[#5F6F66] font-semibold">Total Discarded Food</span>
          <h2 className="font-['Manrope'] font-extrabold text-2xl text-red-700 mt-1">{ov?.totalWastedKg ?? 0} kg</h2>
          <small className="text-xs text-[#5F6F66]">{ov?.estimatedWastePct ?? 0}% of prepared food</small>
        </div>

        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5">
          <span className="text-xs text-[#5F6F66] font-semibold">Low Stock Warnings</span>
          <h2 className="font-['Manrope'] font-extrabold text-2xl text-amber-700 mt-1">{ov?.activeLowStockItems ?? 0}</h2>
          <small className="text-xs text-[#5F6F66]">Ingredients at or below reorder threshold</small>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5">
          <h3 className="font-['Manrope'] font-bold text-sm text-[#173D30] mb-3">Satisfaction Trend (1–5)</h3>
          {data?.feedbackTrends?.length ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.feedbackTrends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis domain={[1, 5]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="rating" stroke="#245B45" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-[#5F6F66] py-12 text-center">No feedback trend records yet.</p>
          )}
        </div>

        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5">
          <h3 className="font-['Manrope'] font-bold text-sm text-[#173D30] mb-3">Daily Discarded Food (kg)</h3>
          {data?.wasteTrends?.length ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.wasteTrends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="wastedKg" name="Discarded (kg)" fill="#DC2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-[#5F6F66] py-12 text-center">No waste trend records yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
