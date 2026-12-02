import { useEffect, useState } from "react";
import { Save, Sparkles, Building2 } from "lucide-react";
import { apiRequest } from "../../../../api/client";
import { useToast } from "../../../../app/ToastContext";

export function SettingsPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: "",
    institution: "",
    campus: "",
    city: "",
    mealTimings: { breakfast: "", lunch: "", snacks: "", dinner: "" }
  });
  const [aiConfig, setAiConfig] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest<{ data: { mess: any; aiConfig: any } }>("/admin/settings")
      .then(res => {
        if (res.data?.mess) setForm(res.data.mess);
        if (res.data?.aiConfig) setAiConfig(res.data.aiConfig);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/admin/settings", { method: "PUT", body: JSON.stringify(form) });
      showToast("Mess configuration saved.", "success");
    } catch (err: any) {
      showToast(err?.message || "Failed to save settings", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-7 max-w-4xl">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#245B45]">MESS CONFIGURATION</p>
        <h1 className="font-['Manrope'] font-extrabold text-2xl sm:text-3xl text-[#173D30] mt-1">Mess Settings</h1>
        <p className="text-sm text-[#5F6F66] mt-1">
          Configure JK Lakshmipat University dining hall details, meal timings, and review AI backend status.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-[#E2EAE3] rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2 text-[#173D30]">
          <Building2 size={18} className="text-[#245B45]" />
          <h2 className="font-['Manrope'] font-bold text-base">Dining Hall Profile</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="text-xs font-semibold">Mess Name</span>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2 border border-[#D4DFD6] rounded-xl text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold">Institution</span>
            <input
              type="text"
              value={form.institution}
              onChange={e => setForm({ ...form, institution: e.target.value })}
              className="w-full px-3.5 py-2 border border-[#D4DFD6] rounded-xl text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold">Campus</span>
            <input
              type="text"
              value={form.campus}
              onChange={e => setForm({ ...form, campus: e.target.value })}
              className="w-full px-3.5 py-2 border border-[#D4DFD6] rounded-xl text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold">City</span>
            <input
              type="text"
              value={form.city}
              onChange={e => setForm({ ...form, city: e.target.value })}
              className="w-full px-3.5 py-2 border border-[#D4DFD6] rounded-xl text-sm"
            />
          </label>
        </div>

        <h3 className="font-['Manrope'] font-bold text-sm text-[#173D30] pt-2">Default Meal Service Timings</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(["breakfast", "lunch", "snacks", "dinner"] as const).map(slot => (
            <label key={slot} className="block space-y-1">
              <span className="text-xs font-semibold capitalize">{slot === "snacks" ? "Evening Snacks" : slot}</span>
              <input
                type="text"
                value={form.mealTimings?.[slot] || ""}
                onChange={e =>
                  setForm({
                    ...form,
                    mealTimings: { ...form.mealTimings, [slot]: e.target.value }
                  })
                }
                className="w-full px-3 py-2 border border-[#D4DFD6] rounded-xl text-xs"
              />
            </label>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#245B45] hover:bg-[#173D30] text-white text-xs font-semibold px-5 py-2.5 rounded-xl"
        >
          <Save size={14} /> {saving ? "Saving…" : "Save Settings"}
        </button>
      </form>

      <section className="bg-[#EAF3EC] border border-[#CBE0D0] rounded-2xl p-6 space-y-2">
        <div className="flex items-center gap-2 text-[#173D30]">
          <Sparkles size={18} className="text-[#245B45]" />
          <h3 className="font-['Manrope'] font-bold text-base">AI Intelligence Backend Status</h3>
        </div>
        <p className="text-xs text-[#3C5144]">
          Current Analysis Mode:{" "}
          <b>
            {aiConfig?.llmConfigured
              ? `External LLM Enabled (${aiConfig.provider} · ${aiConfig.model})`
              : "Transparent Rule-Based & Statistical Fallback (configure GEMINI_API_KEY or OPENAI_API_KEY in backend/.env to enable LLM narrative summaries)"}
          </b>
        </p>
      </section>
    </div>
  );
}
