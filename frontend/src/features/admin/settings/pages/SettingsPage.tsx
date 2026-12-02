import { useEffect, useState } from "react";
import { Save, Sparkles, Building2 } from "lucide-react";
import { apiRequest } from "../../../../api/client";
import { useToast } from "../../../../app/ToastContext";
import { PageTransition } from "../../../../components/motion/MotionPrimitives";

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
      .then((res) => {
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
    <PageTransition className="space-y-7 max-w-4xl pb-8">
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">
          MESS CONFIGURATION
        </p>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#101713] mt-1">Mess Settings</h1>
        <p className="text-sm text-[#46544C] mt-1">
          Configure JK Lakshmipat University dining hall details, meal timings, and review AI backend status.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-[#DFE5DE] rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2 text-[#101713]">
          <Building2 size={18} className="text-[#16865A]" />
          <h2 className="font-display font-bold text-base">Dining Hall Profile</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#101713]">Mess Name</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2 border border-[#DFE5DE] rounded-xl text-sm bg-[#F7F8F3]/60 focus:bg-white focus:outline-none focus:border-[#16865A]"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#101713]">Institution</span>
            <input
              type="text"
              value={form.institution}
              onChange={(e) => setForm({ ...form, institution: e.target.value })}
              className="w-full px-3.5 py-2 border border-[#DFE5DE] rounded-xl text-sm bg-[#F7F8F3]/60 focus:bg-white focus:outline-none focus:border-[#16865A]"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#101713]">Campus</span>
            <input
              type="text"
              value={form.campus}
              onChange={(e) => setForm({ ...form, campus: e.target.value })}
              className="w-full px-3.5 py-2 border border-[#DFE5DE] rounded-xl text-sm bg-[#F7F8F3]/60 focus:bg-white focus:outline-none focus:border-[#16865A]"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#101713]">City</span>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-3.5 py-2 border border-[#DFE5DE] rounded-xl text-sm bg-[#F7F8F3]/60 focus:bg-white focus:outline-none focus:border-[#16865A]"
            />
          </label>
        </div>

        <h3 className="font-display font-bold text-sm text-[#101713] pt-2">Default Meal Service Timings</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(["breakfast", "lunch", "snacks", "dinner"] as const).map((slot) => (
            <label key={slot} className="block space-y-1.5">
              <span className="text-xs font-semibold capitalize text-[#46544C]">
                {slot === "snacks" ? "Evening Snacks" : slot}
              </span>
              <input
                type="text"
                value={form.mealTimings?.[slot] || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    mealTimings: { ...form.mealTimings, [slot]: e.target.value }
                  })
                }
                className="w-full px-3 py-2 border border-[#DFE5DE] rounded-xl text-xs bg-[#F7F8F3]/60 focus:bg-white focus:outline-none focus:border-[#16865A]"
              />
            </label>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#123B2A] hover:bg-[#16865A] text-white text-xs font-semibold px-5 py-2.5 rounded-full transition"
        >
          <Save size={14} /> {saving ? "Saving…" : "Save Settings"}
        </button>
      </form>

      <section className="bg-white border border-[#DFE5DE] rounded-2xl p-6 space-y-2.5">
        <div className="flex items-center gap-2 text-[#101713]">
          <Sparkles size={17} className="text-[#16865A]" />
          <h2 className="font-display font-bold text-base">AI & Recommendation Engine Status</h2>
        </div>
        <p className="text-xs text-[#46544C]">
          Configured Provider: <b className="text-[#101713]">{aiConfig?.provider || "local"}</b> · Model:{" "}
          <b className="text-[#101713]">{aiConfig?.model || "statistical-fallback"}</b> · Status:{" "}
          <b className="text-[#16865A]">
            {aiConfig?.configured ? "External LLM Connected" : "Statistical & Rule-Based Fallback Active"}
          </b>
        </p>
        <p className="text-[11px] text-[#6C7B72]">
          {aiConfig?.note || "AI features safely fall back to statistical analysis if no external API key is configured."}
        </p>
      </section>
    </PageTransition>
  );
}
