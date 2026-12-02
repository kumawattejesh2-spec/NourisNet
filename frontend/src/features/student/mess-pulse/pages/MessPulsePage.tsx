import { useState, useEffect } from "react";
import { Star, MessageSquare, ThumbsUp, CheckCircle, Sparkles, Send, History } from "lucide-react";
import { apiRequest } from "../../../../api/client";
import { useAuth } from "../../../../app/AuthContext";

const quickTagsList = [
  "Excellent taste",
  "Great seasoning",
  "Fresh & hot",
  "Too spicy",
  "Too oily",
  "Adequate portion",
  "Would eat again"
];

export function MessPulsePage() {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [tasteRating, setTasteRating] = useState(5);
  const [portionRating, setPortionRating] = useState(4);
  const [qualityRating, setQualityRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(["Excellent taste", "Would eat again"]);
  const [comments, setComments] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    loadFeedbackHistory();
  }, []);

  const loadFeedbackHistory = async () => {
    try {
      const res = await apiRequest<{ success: boolean; data: { feedback: any[] } }>("/feedback/my");
      if (res.data?.feedback) setHistory(res.data.feedback);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest("/feedback", {
        method: "POST",
        body: JSON.stringify({
          mealId: "meal-today-lunch",
          rating,
          tasteRating,
          portionRating,
          qualityRating,
          quickTags: selectedTags,
          comments
        })
      });
      setSubmitted(true);
      loadFeedbackHistory();
    } catch (err: any) {
      alert(err.message || "Failed to submit feedback");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: 900 }}>
      <div>
        <p className="eyebrow" style={{ color: "var(--green)", fontWeight: 700 }}>STUDENT VOICE</p>
        <h1 style={{ fontSize: "24px", margin: "4px 0" }}>Mess Pulse · Rate Today's Dining</h1>
        <p className="muted" style={{ fontSize: "14px" }}>
          Your honest ratings directly adjust upcoming menu recommendations and kitchen portions.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
        {/* Feedback Form Card */}
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "12px", padding: "24px" }}>
          {submitted ? (
            <div style={{ textAlign: "center", padding: "30px 10px" }}>
              <CheckCircle size={44} color="#10b981" style={{ margin: "0 auto 12px" }} />
              <h2 style={{ fontSize: "20px", fontWeight: 700 }}>Thank you for your pulse rating!</h2>
              <p style={{ color: "var(--muted)", fontSize: "14px", marginTop: "6px" }}>
                Chef and the mess committee have received your review.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                style={{ marginTop: "18px", padding: "8px 16px", borderRadius: "6px", background: "var(--green)", color: "#fff", border: "none", cursor: "pointer", fontWeight: 600 }}
              >
                Submit another rating
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 700, marginBottom: "8px" }}>
                  Overall Meal Rating (1 to 5 Stars)
                </label>
                <div style={{ display: "flex", gap: "8px" }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      style={{ background: "none", border: "none", cursor: "pointer", padding: "4px" }}
                    >
                      <Star
                        size={28}
                        fill={star <= rating ? "#f59e0b" : "none"}
                        color={star <= rating ? "#f59e0b" : "#d1d5db"}
                      />
                    </button>
                  ))}
                  <span style={{ alignSelf: "center", marginLeft: "10px", fontWeight: 700, color: "#f59e0b" }}>
                    {rating} / 5
                  </span>
                </div>
              </div>

              {/* Sub-ratings */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--muted)" }}>Taste Rating</label>
                  <select
                    value={tasteRating}
                    onChange={e => setTasteRating(Number(e.target.value))}
                    style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid #d1d5db", marginTop: "4px" }}
                  >
                    {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--muted)" }}>Portion Satisfaction</label>
                  <select
                    value={portionRating}
                    onChange={e => setPortionRating(Number(e.target.value))}
                    style={{ width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid #d1d5db", marginTop: "4px" }}
                  >
                    {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>
              </div>

              {/* Quick tags */}
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "8px" }}>
                  Quick Feedback Tags
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {quickTagsList.map(tag => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        style={{
                          fontSize: "12px",
                          padding: "5px 10px",
                          borderRadius: "100px",
                          border: active ? "1px solid var(--green)" : "1px solid #e5e7eb",
                          background: active ? "#ecfdf5" : "#f9fafb",
                          color: active ? "var(--green)" : "#4b5563",
                          cursor: "pointer",
                          fontWeight: active ? 600 : 400
                        }}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Comments */}
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "6px" }}>
                  Detailed Comments / Suggestions
                </label>
                <textarea
                  rows={3}
                  value={comments}
                  onChange={e => setComments(e.target.value)}
                  placeholder="Share details on spice level, freshness, or dishes you'd like to see..."
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "13px" }}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                style={{
                  background: "var(--green)",
                  color: "#fff",
                  border: "none",
                  padding: "12px",
                  borderRadius: "8px",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px"
                }}
              >
                {submitting ? "Submitting Pulse..." : <><Send size={16} /> Submit Feedback</>}
              </button>
            </form>
          )}
        </div>

        {/* History Panel */}
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "12px", padding: "24px" }}>
          <h2 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "14px", display: "flex", alignItems: "center", gap: "8px" }}>
            <History size={18} color="var(--green)" /> Your Submitted Feedback
          </h2>

          {history.length === 0 ? (
            <p style={{ color: "var(--muted)", fontSize: "13px" }}>No previous feedback recorded yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {history.map((item, idx) => (
                <div key={idx} style={{ padding: "12px", borderRadius: "8px", background: "#f9fafb", border: "1px solid #f3f4f6" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      {[1, 2, 3, 4, 5].map(s => (
                        <Star key={s} size={13} fill={s <= item.rating ? "#f59e0b" : "none"} color={s <= item.rating ? "#f59e0b" : "#d1d5db"} />
                      ))}
                    </div>
                    <small style={{ color: "var(--muted)", fontSize: "11px" }}>{new Date(item.createdAt).toLocaleDateString()}</small>
                  </div>
                  {item.comments && <p style={{ fontSize: "13px", margin: "6px 0 0", color: "#374151" }}>"{item.comments}"</p>}
                  {item.quickTags?.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginTop: "6px" }}>
                      {item.quickTags.map((t: string) => (
                        <span key={t} style={{ fontSize: "11px", background: "#e5e7eb", padding: "2px 6px", borderRadius: "4px" }}>{t}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
