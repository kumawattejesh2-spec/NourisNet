import { useState, useEffect } from "react";
import { Heart, Check, Save, Sparkles, AlertCircle } from "lucide-react";
import { apiRequest } from "../../../../api/client";

export function PreferencesPage() {
  const [prefs, setPrefs] = useState({
    isVegetarian: true,
    isVegan: false,
    isJain: false,
    lessSpicy: false,
    lessOily: true,
    favoriteIngredients: ["Paneer", "Basmati Rice", "Curd"],
    dislikedIngredients: ["Excess Mustard Oil"]
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [ingredientInput, setIngredientInput] = useState("");

  useEffect(() => {
    async function loadPrefs() {
      try {
        const res = await apiRequest<{ success: boolean; data: { preferences: any } }>("/student/preferences");
        if (res.data?.preferences) {
          setPrefs(res.data.preferences);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadPrefs();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiRequest("/student/preferences", {
        method: "PUT",
        body: JSON.stringify(prefs)
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      alert("Failed to save preferences");
    } finally {
      setSaving(false);
    }
  };

  const addIngredient = () => {
    if (ingredientInput.trim() && !prefs.favoriteIngredients.includes(ingredientInput.trim())) {
      setPrefs({
        ...prefs,
        favoriteIngredients: [...prefs.favoriteIngredients, ingredientInput.trim()]
      });
      setIngredientInput("");
    }
  };

  const removeIngredient = (ing: string) => {
    setPrefs({
      ...prefs,
      favoriteIngredients: prefs.favoriteIngredients.filter(i => i !== ing)
    });
  };

  return (
    <div style={{ maxWidth: 800, display: "flex", flexDirection: "column", gap: "24px" }}>
      <div>
        <p className="eyebrow" style={{ color: "var(--green)", fontWeight: 700 }}>DINING PROFILE</p>
        <h1 style={{ fontSize: "24px", margin: "4px 0" }}>Food Preferences</h1>
        <p className="muted" style={{ fontSize: "14px" }}>
          NourishNet factors your dietary constraints and preferences into smart menu recommendations.
        </p>
      </div>

      {saved && (
        <div style={{ background: "#ecfdf5", border: "1px solid #10b981", color: "#065f46", padding: "12px 16px", borderRadius: "8px", fontSize: "14px", display: "flex", alignItems: "center", gap: "8px" }}>
          <Check size={18} />
          <span>Your food preferences were saved successfully!</span>
        </div>
      )}

      <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "12px", padding: "24px", display: "flex", flexDirection: "column", gap: "20px" }}>
        <h2 style={{ fontSize: "16px", fontWeight: 700 }}>Dietary Choices</h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px", border: "1px solid #e5e7eb", borderRadius: "8px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={prefs.isVegetarian}
              onChange={e => setPrefs({ ...prefs, isVegetarian: e.target.checked })}
              style={{ width: "18px", height: "18px", accentColor: "var(--green)" }}
            />
            <div>
              <b style={{ display: "block", fontSize: "14px" }}>Vegetarian</b>
              <small style={{ color: "var(--muted)", fontSize: "12px" }}>Plant and dairy-based food</small>
            </div>
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px", border: "1px solid #e5e7eb", borderRadius: "8px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={prefs.isVegan}
              onChange={e => setPrefs({ ...prefs, isVegan: e.target.checked })}
              style={{ width: "18px", height: "18px", accentColor: "var(--green)" }}
            />
            <div>
              <b style={{ display: "block", fontSize: "14px" }}>Vegan</b>
              <small style={{ color: "var(--muted)", fontSize: "12px" }}>Zero dairy or animal products</small>
            </div>
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px", border: "1px solid #e5e7eb", borderRadius: "8px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={prefs.isJain}
              onChange={e => setPrefs({ ...prefs, isJain: e.target.checked })}
              style={{ width: "18px", height: "18px", accentColor: "var(--green)" }}
            />
            <div>
              <b style={{ display: "block", fontSize: "14px" }}>Jain Dining</b>
              <small style={{ color: "var(--muted)", fontSize: "12px" }}>No root vegetables or onions</small>
            </div>
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px", border: "1px solid #e5e7eb", borderRadius: "8px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={prefs.lessSpicy}
              onChange={e => setPrefs({ ...prefs, lessSpicy: e.target.checked })}
              style={{ width: "18px", height: "18px", accentColor: "var(--green)" }}
            />
            <div>
              <b style={{ display: "block", fontSize: "14px" }}>Less Spicy</b>
              <small style={{ color: "var(--muted)", fontSize: "12px" }}>Mild spice levels preferred</small>
            </div>
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px", border: "1px solid #e5e7eb", borderRadius: "8px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={prefs.lessOily}
              onChange={e => setPrefs({ ...prefs, lessOily: e.target.checked })}
              style={{ width: "18px", height: "18px", accentColor: "var(--green)" }}
            />
            <div>
              <b style={{ display: "block", fontSize: "14px" }}>Low Oil / Light</b>
              <small style={{ color: "var(--muted)", fontSize: "12px" }}>Lower oil and ghee in preparation</small>
            </div>
          </label>
        </div>

        <div>
          <h2 style={{ fontSize: "16px", fontWeight: 700, margin: "10px 0 6px" }}>Preferred Ingredients</h2>
          <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
            <input
              type="text"
              placeholder="e.g. Soya Chunks, Mushroom, Sprouted Moong..."
              value={ingredientInput}
              onChange={e => setIngredientInput(e.target.value)}
              style={{ flex: 1, padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px", fontSize: "13px" }}
            />
            <button
              type="button"
              onClick={addIngredient}
              style={{ padding: "8px 16px", background: "var(--green)", color: "#fff", border: "none", borderRadius: "6px", fontWeight: 600, cursor: "pointer" }}
            >
              Add
            </button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {prefs.favoriteIngredients?.map(ing => (
              <span key={ing} style={{ background: "#ecfdf5", color: "#065f46", padding: "4px 10px", borderRadius: "100px", fontSize: "13px", display: "flex", alignItems: "center", gap: "6px" }}>
                {ing}
                <button
                  type="button"
                  onClick={() => removeIngredient(ing)}
                  style={{ background: "none", border: "none", color: "#065f46", cursor: "pointer", fontWeight: 700, padding: 0 }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          style={{
            alignSelf: "flex-start",
            padding: "10px 24px",
            background: "var(--green)",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}
        >
          {saving ? "Saving Changes..." : <><Save size={16} /> Save Food Preferences</>}
        </button>
      </div>
    </div>
  );
}
