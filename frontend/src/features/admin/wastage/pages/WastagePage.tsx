import { useEffect, useState } from "react";
import { Plus, Sparkles, Trash2, AlertTriangle, Edit3 } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { apiRequest } from "../../../../api/client";
import { useToast } from "../../../../app/ToastContext";

export function WastagePage() {
  const { showToast } = useToast();
  const [records, setRecords] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [aiReport, setAiReport] = useState<any>(null);
  const [dishes, setDishes] = useState<any[]>([]);
  const [showLog, setShowLog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    serviceDate: new Date().toISOString().split("T")[0],
    mealType: "lunch",
    dishName: "",
    preparedQuantity: 45,
    consumedQuantity: 40,
    discardedQuantity: 4,
    unit: "kg",
    disposalMethod: "discarded",
    wastageReason: "Post-service surplus"
  });

  const loadAll = async () => {
    try {
      const [listRes, anRes, aiRes, dRes] = await Promise.all([
        apiRequest<{ data: { wastage: any[] } }>("/admin/waste"),
        apiRequest<{ data: any }>("/admin/waste/analytics"),
        apiRequest<{ data: { report: any } }>("/admin/waste/ai-analysis"),
        apiRequest<{ data: { dishes: any[] } }>("/admin/dishes")
      ]);
      setRecords(listRes.data?.wastage || []);
      setAnalytics(anRes.data || null);
      setAiReport(aiRes.data?.report || null);
      setDishes(dRes.data?.dishes || []);
    } catch (e: any) {
      showToast(e?.message || "Failed to load food waste records", "error");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const remainingComputed = Math.max(0, Number((form.preparedQuantity - form.consumedQuantity).toFixed(2)));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.consumedQuantity > form.preparedQuantity) {
      showToast("Consumed quantity cannot exceed prepared quantity.", "error");
      return;
    }
    if (form.discardedQuantity > remainingComputed) {
      showToast("Discarded quantity cannot exceed remaining quantity.", "error");
      return;
    }

    try {
      if (editingId) {
        await apiRequest(`/admin/waste/${editingId}`, { method: "PUT", body: JSON.stringify(form) });
        showToast("Waste record updated.", "success");
      } else {
        await apiRequest("/admin/waste", { method: "POST", body: JSON.stringify(form) });
        showToast("Food waste entry recorded.", "success");
      }
      setShowLog(false);
      setEditingId(null);
      loadAll();
    } catch (err: any) {
      showToast(err?.message || "Failed to save waste record", "error");
    }
  };

  const handleEdit = (r: any) => {
    setEditingId(r.id);
    setForm({
      serviceDate: r.serviceDate,
      mealType: r.mealType,
      dishName: r.dishName,
      preparedQuantity: r.preparedQuantity,
      consumedQuantity: r.consumedQuantity,
      discardedQuantity: r.discardedQuantity ?? r.wastedQuantity,
      unit: r.unit,
      disposalMethod: r.disposalMethod || "discarded",
      wastageReason: r.wastageReason || ""
    });
    setShowLog(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/admin/waste/${id}`, { method: "DELETE" });
      showToast("Waste record deleted.", "info");
      loadAll();
    } catch (err: any) {
      showToast(err?.message || "Failed to delete record", "error");
    }
  };

  const totals = analytics?.totals || { preparedKg: 0, consumedKg: 0, remainingKg: 0, discardedKg: 0, estimatedWastePct: 0 };

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#245B45]">SUSTAINABLE KITCHEN OPERATIONS</p>
          <h1 className="font-['Manrope'] font-extrabold text-2xl sm:text-3xl text-[#173D30] mt-1">
            Food Waste Management
          </h1>
          <p className="text-sm text-[#5F6F66] mt-1">
            Track prepared, consumed, remaining, and discarded quantities per dish across Breakfast, Lunch, Snacks & Dinner.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setShowLog(s => !s);
          }}
          className="inline-flex items-center gap-2 bg-[#245B45] hover:bg-[#173D30] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition self-start"
        >
          <Plus size={15} /> Log Food Waste Entry
        </button>
      </div>

      {/* Add / Edit Form */}
      {showLog && (
        <form onSubmit={handleSubmit} className="bg-white border border-[#245B45]/30 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-['Manrope'] font-bold text-base text-[#173D30]">
              {editingId ? "Edit Food Waste Entry" : "Record Daily Preparation & Waste"}
            </h3>
            <button type="button" onClick={() => setShowLog(false)} className="text-xs text-[#5F6F66] hover:underline">
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Dish Name</span>
              <input
                type="text"
                list="waste-dish-options"
                required
                placeholder="Select or type dish name"
                value={form.dishName}
                onChange={e => setForm({ ...form, dishName: e.target.value })}
                className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-sm"
              />
              <datalist id="waste-dish-options">
                {dishes.map(d => (
                  <option key={d.id} value={d.name} />
                ))}
              </datalist>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold">Service Date</span>
              <input
                type="date"
                required
                value={form.serviceDate}
                onChange={e => setForm({ ...form, serviceDate: e.target.value })}
                className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-sm"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold">Meal Category</span>
              <select
                value={form.mealType}
                onChange={e => setForm({ ...form, mealType: e.target.value })}
                className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-sm bg-white"
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="snacks">Evening Snacks</option>
                <option value="dinner">Dinner</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold">Measurement Unit</span>
              <select
                value={form.unit}
                onChange={e => setForm({ ...form, unit: e.target.value })}
                className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-sm bg-white"
              >
                <option value="kg">Kilograms (kg)</option>
                <option value="g">Grams (g)</option>
                <option value="portions">Portions</option>
                <option value="L">Litres (L)</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Prepared ({form.unit})</span>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                value={form.preparedQuantity}
                onChange={e => {
                  const prep = Number(e.target.value);
                  const rem = Math.max(0, Number((prep - form.consumedQuantity).toFixed(2)));
                  setForm({
                    ...form,
                    preparedQuantity: prep,
                    discardedQuantity: Math.min(form.discardedQuantity, rem)
                  });
                }}
                className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-sm"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold">Served / Consumed ({form.unit})</span>
              <input
                type="number"
                step="0.1"
                min="0"
                max={form.preparedQuantity}
                required
                value={form.consumedQuantity}
                onChange={e => {
                  const cons = Number(e.target.value);
                  const rem = Math.max(0, Number((form.preparedQuantity - cons).toFixed(2)));
                  setForm({
                    ...form,
                    consumedQuantity: cons,
                    discardedQuantity: Math.min(form.discardedQuantity, rem)
                  });
                }}
                className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-sm"
              />
            </label>

            <div className="block space-y-1">
              <span className="text-xs font-semibold text-[#5F6F66]">Remaining After Service</span>
              <div className="px-3 py-2 border border-[#E2EAE3] bg-[#FAF8F1] rounded-xl text-sm font-bold text-[#173D30]">
                {remainingComputed} {form.unit}
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold">Actually Discarded ({form.unit})</span>
              <input
                type="number"
                step="0.1"
                min="0"
                max={remainingComputed}
                required
                value={form.discardedQuantity}
                onChange={e => setForm({ ...form, discardedQuantity: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-sm"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold">Disposal Method</span>
              <select
                value={form.disposalMethod}
                onChange={e => setForm({ ...form, disposalMethod: e.target.value })}
                className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-sm bg-white"
              >
                <option value="discarded">Discarded</option>
                <option value="reused">Reused safely</option>
                <option value="donated">Donated</option>
                <option value="composted">Composted</option>
              </select>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <label className="block space-y-1 flex-1 w-full">
              <span className="text-xs font-semibold">Reason / Observation</span>
              <input
                type="text"
                value={form.wastageReason}
                onChange={e => setForm({ ...form, wastageReason: e.target.value })}
                placeholder="e.g. Lower hostel turnout, over-prepared batch, spice level"
                className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-sm"
              />
            </label>
            <button type="submit" className="px-6 py-2.5 bg-[#245B45] hover:bg-[#173D30] text-white text-xs font-semibold rounded-xl shrink-0">
              {editingId ? "Update Entry" : "Save Waste Entry"}
            </button>
          </div>
        </form>
      )}

      {/* Waste KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-4">
          <span className="text-xs text-[#5F6F66]">Total Prepared</span>
          <p className="font-['Manrope'] font-extrabold text-xl text-[#173D30] mt-1">{totals.preparedKg} kg</p>
        </div>
        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-4">
          <span className="text-xs text-[#5F6F66]">Total Consumed</span>
          <p className="font-['Manrope'] font-extrabold text-xl text-[#245B45] mt-1">{totals.consumedKg} kg</p>
        </div>
        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-4">
          <span className="text-xs text-[#5F6F66]">Total Remaining</span>
          <p className="font-['Manrope'] font-extrabold text-xl text-amber-700 mt-1">{totals.remainingKg} kg</p>
        </div>
        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-4">
          <span className="text-xs text-[#5F6F66]">Total Discarded</span>
          <p className="font-['Manrope'] font-extrabold text-xl text-red-700 mt-1">{totals.discardedKg} kg</p>
        </div>
        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-4 col-span-2 lg:col-span-1">
          <span className="text-xs text-[#5F6F66]">Estimated Waste %</span>
          <p className="font-['Manrope'] font-extrabold text-xl text-[#173D30] mt-1">{totals.estimatedWastePct}%</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5">
          <h3 className="font-['Manrope'] font-bold text-sm text-[#173D30] mb-3">Dish-Wise Wastage (Discarded vs Remaining kg)</h3>
          {analytics?.dishWise?.length ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.dishWise.slice(0, 7)}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2EE" />
                  <XAxis dataKey="dishName" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="remainingKg" name="Remaining (kg)" fill="#D97706" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="discardedKg" name="Discarded (kg)" fill="#DC2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-[#5F6F66] py-12 text-center">No dish wastage records yet.</p>
          )}
        </div>

        <div className="bg-white border border-[#E2EAE3] rounded-2xl p-5">
          <h3 className="font-['Manrope'] font-bold text-sm text-[#173D30] mb-3">Daily Waste Trend (kg) & Meal Breakdown</h3>
          {analytics?.dailyTrends?.length ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.dailyTrends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2EE" />
                  <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="discardedKg" name="Discarded (kg)" stroke="#DC2626" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="remainingKg" name="Remaining (kg)" stroke="#D97706" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-[#5F6F66] py-12 text-center">No daily trend records yet.</p>
          )}
        </div>
      </div>

      {/* AI Food Waste Intelligence Report */}
      {aiReport && (
        <section className="bg-white border border-[#CBE0D0] rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-[#245B45]" />
              <h2 className="font-['Manrope'] font-bold text-lg text-[#173D30]">{aiReport.title}</h2>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#EAF3EC] text-[#173D30]">
              {aiReport.mode === "ai-generated"
                ? `AI-Generated (${aiReport.modelName})`
                : aiReport.mode === "insufficient-data"
                  ? "Insufficient Data"
                  : "Rule-Based Waste Analysis"}
            </span>
          </div>

          <p className="text-sm font-medium text-[#173D30] bg-[#FAF8F1] border border-[#E2EAE3] rounded-xl p-4">
            <b>Key Finding:</b> {aiReport.keyFinding}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border border-[#E2EAE3] p-4 space-y-2">
              <b className="text-[#173D30] flex items-center gap-1.5">
                <AlertTriangle size={14} className="text-amber-600" /> POSSIBLE REASONS
              </b>
              <ul className="list-disc pl-4 space-y-1 text-[#4D5D54]">
                {(aiReport.possibleReasons || []).map((r: string, i: number) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-[#EAF3EC]/60 border border-[#D4E6D8] p-4 space-y-2">
              <b className="text-[#173D30] block">RECOMMENDATIONS FOR ADMIN REVIEW</b>
              <ul className="space-y-1.5 text-[#26352D]">
                {(aiReport.recommendations || []).map((rec: any, i: number) => (
                  <li key={i}>
                    <b>{rec.action}</b> — <span className="text-[#496054]">{rec.rationale}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="text-[11px] text-[#6B7B71]">{aiReport.disclaimer}</p>
        </section>
      )}

      {/* Records Table */}
      <div className="bg-white border border-[#E2EAE3] rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#FAF8F1] border-b border-[#E2EAE3] text-[#4D5D54]">
              <th className="p-3.5">Date</th>
              <th className="p-3.5">Meal</th>
              <th className="p-3.5">Dish</th>
              <th className="p-3.5">Prepared</th>
              <th className="p-3.5">Consumed</th>
              <th className="p-3.5">Remaining</th>
              <th className="p-3.5">Discarded</th>
              <th className="p-3.5">Waste %</th>
              <th className="p-3.5">Reason & Disposal</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F4F0]">
            {records.length === 0 ? (
              <tr>
                <td colSpan={10} className="p-8 text-center text-[#5F6F66]">
                  No waste records logged yet.
                </td>
              </tr>
            ) : (
              records.map(r => (
                <tr key={r.id}>
                  <td className="p-3.5 text-[#5F6F66] whitespace-nowrap">{r.serviceDate}</td>
                  <td className="p-3.5 font-semibold capitalize">{r.mealType}</td>
                  <td className="p-3.5 font-bold text-[#173D30]">
                    {r.dishName}
                    {r.isDemo && (
                      <span className="ml-2 text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                        Demo
                      </span>
                    )}
                  </td>
                  <td className="p-3.5">{r.preparedQuantity} {r.unit}</td>
                  <td className="p-3.5">{r.consumedQuantity} {r.unit}</td>
                  <td className="p-3.5 text-amber-700 font-medium">{r.remainingQuantity} {r.unit}</td>
                  <td className="p-3.5 text-red-700 font-bold">{r.discardedQuantity ?? r.wastedQuantity} {r.unit}</td>
                  <td className="p-3.5 font-semibold">{r.wastePercentage ?? 0}%</td>
                  <td className="p-3.5 text-[#5F6F66]">
                    <span className="capitalize font-medium text-[#26352D]">{r.disposalMethod || "discarded"}</span>
                    {r.wastageReason ? ` · ${r.wastageReason}` : ""}
                  </td>
                  <td className="p-3.5 text-right whitespace-nowrap">
                    <button type="button" onClick={() => handleEdit(r)} className="text-[#245B45] hover:underline mr-3 inline-flex items-center gap-1">
                      <Edit3 size={12} /> Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(r.id)} className="text-red-600 hover:underline inline-flex items-center gap-1">
                      <Trash2 size={12} /> Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
