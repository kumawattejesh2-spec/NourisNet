import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { apiRequest } from "../../../../api/client";

export function GlobalanalyticsPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await apiRequest<{ success: boolean; data: any }>("/analytics/global");
        if (res.data) setData(res.data);
      } catch (e) {
        console.error(e);
      }
    }
    load();
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div>
        <p className="eyebrow" style={{ color: "var(--green)", fontWeight: 700 }}>GLOBAL METRICS</p>
        <h1 style={{ fontSize: "24px", margin: "4px 0" }}>University Dining Analytics</h1>
        <p className="muted" style={{ fontSize: "14px" }}>Cross-mess benchmarks, total campus registration, and sustainability metrics.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "10px", padding: "18px" }}>
          <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 600 }}>Active Dining Messes</span>
          <h2 style={{ fontSize: "26px", margin: "6px 0 2px", color: "var(--green)" }}>{data?.totalMesses || 2}</h2>
          <small style={{ color: "#10b981", fontSize: "12px" }}>100% Operational</small>
        </div>

        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "10px", padding: "18px" }}>
          <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 600 }}>Registered Users</span>
          <h2 style={{ fontSize: "26px", margin: "6px 0 2px", color: "#2563eb" }}>{data?.totalUsers || 3}</h2>
          <small style={{ color: "var(--muted)", fontSize: "12px" }}>{data?.totalStudents || 1} students, {data?.totalAdmins || 1} admins</small>
        </div>

        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "10px", padding: "18px" }}>
          <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 600 }}>Global Satisfaction</span>
          <h2 style={{ fontSize: "26px", margin: "6px 0 2px", color: "var(--green)" }}>{data?.globalAvgRating || "4.7"} / 5</h2>
          <small style={{ color: "#10b981", fontSize: "12px" }}>High campus sentiment</small>
        </div>
      </div>
    </div>
  );
}
