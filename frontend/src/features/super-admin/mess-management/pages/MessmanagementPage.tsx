import { useState, useEffect } from "react";
import { Utensils, Plus, Building2, MapPin } from "lucide-react";
import { apiRequest } from "../../../../api/client";

export function MessmanagementPage() {
  const [messes, setMesses] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", campus: "North Campus" });

  useEffect(() => {
    loadMesses();
  }, []);

  const loadMesses = async () => {
    try {
      const res = await apiRequest<{ success: boolean; data: { messes: any[] } }>("/admin/messes");
      if (res.data?.messes) setMesses(res.data.messes);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/admin/messes", {
        method: "POST",
        body: JSON.stringify(form)
      });
      setShowAdd(false);
      setForm({ name: "", campus: "North Campus" });
      loadMesses();
    } catch {
      alert("Failed to add mess");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "14px" }}>
        <div>
          <p className="eyebrow" style={{ color: "var(--green)", fontWeight: 700 }}>CAMPUS FACILITIES</p>
          <h1 style={{ fontSize: "24px", margin: "4px 0" }}>Mess Facility Directory</h1>
          <p className="muted" style={{ fontSize: "14px" }}>Oversee participating university dining halls and campus allocations.</p>
        </div>

        <button
          onClick={() => setShowAdd(!showAdd)}
          style={{ padding: "9px 16px", background: "var(--green)", color: "#fff", border: "none", borderRadius: "8px", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
        >
          <Plus size={16} /> Register New Mess
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "12px", padding: "20px", display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "12px", alignItems: "flex-end" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>Mess Facility Name</label>
            <input type="text" required placeholder="e.g. East Campus Dining Hall" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={{ width: "100%", padding: "8px 10px", border: "1px solid #d1d5db", borderRadius: "6px", fontSize: "13px" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>Campus Zone</label>
            <input type="text" required value={form.campus} onChange={e => setForm({ ...form, campus: e.target.value })} style={{ width: "100%", padding: "8px 10px", border: "1px solid #d1d5db", borderRadius: "6px", fontSize: "13px" }} />
          </div>
          <button type="submit" style={{ padding: "9px 16px", background: "var(--green)", color: "#fff", border: "none", borderRadius: "6px", fontWeight: 600, cursor: "pointer", height: "36px" }}>Register</button>
        </form>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "18px" }}>
        {messes.map(m => (
          <div key={m.id} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "12px", padding: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
              <span style={{ width: "36px", height: "36px", borderRadius: "8px", background: "#ecfdf5", color: "var(--green)", display: "grid", placeItems: "center" }}>
                <Building2 size={20} />
              </span>
              <div>
                <b style={{ fontSize: "15px", display: "block" }}>{m.name}</b>
                <span style={{ fontSize: "12px", color: "var(--muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                  <MapPin size={12} /> {m.campus}
                </span>
              </div>
            </div>
            <div style={{ paddingTop: "12px", borderTop: "1px solid #f3f4f6", display: "flex", justifyContent: "space-between", fontSize: "12px", color: "var(--muted)" }}>
              <span>Status: <b style={{ color: "#16a34a" }}>Operational</b></span>
              <span>Timezone: {m.timezone}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
