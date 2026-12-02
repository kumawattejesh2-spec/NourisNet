import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Star, MessageSquareHeart, Clock } from "lucide-react";
import { apiRequest } from "../../../../api/client";
import { useAuth } from "../../../../app/AuthContext";
import { PageTransition } from "../../../../components/motion/MotionPrimitives";

export function ActivityPage() {
  const { user } = useAuth();
  const [localHistory, setLocalHistory] = useState<Array<{ mealType: string; dishName: string; rating: number; createdAt: string }>>([]);
  const [serverFeedback, setServerFeedback] = useState<any[]>([]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("nourishnet-submitted-history");
      if (raw) setLocalHistory(JSON.parse(raw));
    } catch {
      // ignore
    }
    if (user) {
      apiRequest<{ data: { feedbackHistory?: any[] } }>("/student/activity")
        .then((r) => setServerFeedback(r.data?.feedbackHistory || []))
        .catch(() => {});
    }
  }, [user]);

  const combined = serverFeedback.length > 0 ? serverFeedback : localHistory;

  return (
    <PageTransition className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">
            STUDENT ACTIVITY
          </p>
          <h1 className="font-display font-bold text-3xl text-[#101713] mt-1">My Dining Feedback</h1>
          <p className="text-sm text-[#46544C] mt-1">Recent dish ratings and feedback submitted from your session.</p>
        </div>
        <Link
          to="/student/feedback"
          className="inline-flex items-center gap-2 bg-[#123B2A] hover:bg-[#16865A] text-white font-semibold text-sm px-5 py-2.5 rounded-full transition shadow-sm"
        >
          <MessageSquareHeart size={15} /> Rate a Dish
        </Link>
      </div>

      {combined.length === 0 ? (
        <div className="bg-white border border-dashed border-[#CBD6CC] rounded-2xl p-10 text-center space-y-2">
          <Clock size={26} className="mx-auto text-[#6C7B72]" />
          <h2 className="font-bold text-base text-[#101713]">No feedback submitted yet</h2>
          <p className="text-sm text-[#46544C]">Rate a dish from Today’s Menu to see your activity history here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {combined.map((item, idx) => (
            <div key={idx} className="bg-white border border-[#DFE5DE] rounded-2xl p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-display font-bold text-sm text-[#101713]">{item.dishName || "Meal Feedback"}</p>
                <p className="text-xs text-[#6C7B72] capitalize mt-0.5">
                  {item.mealType === "snacks" ? "High Tea" : item.mealType} · {new Date(item.createdAt).toLocaleString("en-IN")}
                </p>
                {item.comments && <p className="text-xs text-[#46544C] mt-1">“{item.comments}”</p>}
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#D6B36A]/15 border border-[#D6B36A]/35 text-xs font-bold text-[#7A5D21] tabular-nums">
                <Star size={12} className="fill-[#D6B36A] text-[#D6B36A]" /> {item.rating}/5
              </span>
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
