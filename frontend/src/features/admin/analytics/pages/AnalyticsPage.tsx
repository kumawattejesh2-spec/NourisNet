import { useEffect, useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { apiRequest } from "../../../../api/client";
import { PageTransition } from "../../../../components/motion/MotionPrimitives";

export function AnalyticsPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    apiRequest<{ data: any }>("/admin/analytics")
      .then((res) => setData(res.data || null))
      .catch(() => setData(null));
  }, []);

  const ov = data?.overview;

  return (
    <PageTransition className="space-y-7 pb-8">
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">
          CAMPUS INTELLIGENCE
        </p>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#101713] mt-1">
          Mess Operational Analytics
        </h1>
        <p className="text-sm text-[#46544C] mt-1">
          Computed strictly from stored student ratings, food waste logs, and inventory records.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#DFE5DE] rounded-2xl p-5">
          <span className="text-xs text-[#6C7B72] font-semibold">Average Satisfaction</span>
          <h2 className="font-display font-bold text-2xl text-[#123B2A] mt-1 tabular-nums">
            {ov?.averageSatisfaction !== null && ov?.averageSatisfaction !== undefined
              ? `${ov.averageSatisfaction} / 5`
              : "No ratings yet"}
          </h2>
          <small className="text-xs text-[#6C7B72]">{ov?.totalFeedback ?? 0} stored submission(s)</small>
        </div>

        <div className="bg-white border border-[#DFE5DE] rounded-2xl p-5">
          <span className="text-xs text-[#6C7B72] font-semibold">Total Discarded Food</span>
          <h2 className="font-display font-bold text-2xl text-red-700 mt-1 tabular-nums">
            {ov?.totalWastedKg ?? 0} kg
          </h2>
          <small className="text-xs text-[#6C7B72]">{ov?.estimatedWastePct ?? 0}% of prepared food</small>
        </div>

        <div className="bg-white border border-[#DFE5DE] rounded-2xl p-5">
          <span className="text-xs text-[#6C7B72] font-semibold">Low Stock Warnings</span>
          <h2 className="font-display font-bold text-2xl text-[#7A5D21] mt-1 tabular-nums">
            {ov?.activeLowStockItems ?? 0}
          </h2>
          <small className="text-xs text-[#6C7B72]">Ingredients at or below reorder threshold</small>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#DFE5DE] rounded-2xl p-6">
          <h3 className="font-display font-bold text-sm text-[#101713] mb-4">Satisfaction Trend (1–5)</h3>
          {data?.feedbackTrends?.length ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.feedbackTrends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ECEFE9" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#6C7B72" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[1, 5]} tick={{ fontSize: 11, fill: "#6C7B72" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #DFE5DE",
                      fontSize: 12
                    }}
                  />
                  <Line type="monotone" dataKey="rating" stroke="#16865A" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-[#6C7B72] py-12 text-center">No feedback trend records yet.</p>
          )}
        </div>

        <div className="bg-white border border-[#DFE5DE] rounded-2xl p-6">
          <h3 className="font-display font-bold text-sm text-[#101713] mb-4">Daily Discarded Food (kg)</h3>
          {data?.wasteTrends?.length ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.wasteTrends}>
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
                  <Bar dataKey="wastedKg" name="Discarded (kg)" fill="#123B2A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-[#6C7B72] py-12 text-center">No waste trend records yet.</p>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
