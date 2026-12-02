import { dbStore, AIAnalysisReport } from "../config/store";
import { feedbackService, FeedbackFilter } from "./feedback.service";
import { generateStructuredInsight } from "./ai/llmClient";

export interface DishRatingSummary {
  dishName: string;
  averageRating: number;
  count: number;
  positiveCount: number;
  negativeCount: number;
  topTags: string[];
}

export interface FeedbackSummaryReport {
  mode: "ai-generated" | "rule-based" | "insufficient-data";
  modelName?: string;
  generatedAt: string;
  totalAnalyzed: number;
  title: string;
  executiveSummary: string;
  mostLikedDishes: Array<{ dishName: string; averageRating: number; count: number; reason: string }>;
  mostDislikedDishes: Array<{ dishName: string; averageRating: number; count: number; reason: string }>;
  commonComplaints: Array<{ label: string; count: number }>;
  consistentlyLowRated: Array<{ dishName: string; averageRating: number; count: number }>;
  studentSuggestions: string[];
  dishesToRetain: string[];
  dishesNeedingImprovement: Array<{ dishName: string; suggestion: string }>;
  dishesForReplacementReview: Array<{ dishName: string; reason: string }>;
  aiRecommendations: string[];
  dataNotes: string[];
}

export const feedbackAnalysisService = {
  async getAnalytics(messId: string, filters: FeedbackFilter = {}) {
    const records = feedbackService.getFilteredFeedback(messId, filters);
    const total = records.length;

    if (total === 0) {
      return {
        totalFeedback: 0,
        liveCount: 0,
        demoCount: 0,
        averageRating: null,
        positivePercentage: 0,
        neutralPercentage: 0,
        negativePercentage: 0,
        dishRatings: [] as DishRatingSummary[],
        mealRatings: [] as Array<{ mealType: string; averageRating: number; count: number }>,
        trends: [] as Array<{ date: string; averageRating: number; count: number }>,
        topTags: [] as Array<{ tag: string; count: number }>
      };
    }

    const avgRating = Number((records.reduce((s, r) => s + r.rating, 0) / total).toFixed(2));
    const positive = records.filter(r => r.rating >= 4).length;
    const neutral = records.filter(r => r.rating === 3).length;
    const negative = records.filter(r => r.rating <= 2).length;

    const dishMap = new Map<string, { sum: number; count: number; pos: number; neg: number; tags: Map<string, number> }>();
    const mealMap = new Map<string, { sum: number; count: number }>();
    const dateMap = new Map<string, { sum: number; count: number }>();
    const tagMap = new Map<string, number>();

    for (const r of records) {
      const dateKey = (r.serviceDate || r.createdAt.split("T")[0]).slice(0, 10);
      const dEntry = dateMap.get(dateKey) || { sum: 0, count: 0 };
      dEntry.sum += r.rating;
      dEntry.count += 1;
      dateMap.set(dateKey, dEntry);

      if (r.mealType) {
        const mEntry = mealMap.get(r.mealType) || { sum: 0, count: 0 };
        mEntry.sum += r.rating;
        mEntry.count += 1;
        mealMap.set(r.mealType, mEntry);
      }

      if (r.dishName && r.feedbackScope !== "overall" && r.dishName !== "Overall Meal Experience") {
        const dishEntry = dishMap.get(r.dishName) || { sum: 0, count: 0, pos: 0, neg: 0, tags: new Map() };
        dishEntry.sum += r.rating;
        dishEntry.count += 1;
        if (r.rating >= 4) dishEntry.pos += 1;
        if (r.rating <= 2) dishEntry.neg += 1;
        for (const t of r.quickTags || []) {
          dishEntry.tags.set(t, (dishEntry.tags.get(t) || 0) + 1);
        }
        dishMap.set(r.dishName, dishEntry);
      }

      for (const t of r.quickTags || []) {
        tagMap.set(t, (tagMap.get(t) || 0) + 1);
      }
    }

    const dishRatings: DishRatingSummary[] = Array.from(dishMap.entries())
      .map(([dishName, v]) => ({
        dishName,
        averageRating: Number((v.sum / v.count).toFixed(2)),
        count: v.count,
        positiveCount: v.pos,
        negativeCount: v.neg,
        topTags: Array.from(v.tags.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([t]) => t)
      }))
      .sort((a, b) => b.averageRating - a.averageRating);

    const mealOrder = ["breakfast", "lunch", "snacks", "dinner"];
    const mealRatings = Array.from(mealMap.entries())
      .map(([mealType, v]) => ({
        mealType,
        averageRating: Number((v.sum / v.count).toFixed(2)),
        count: v.count
      }))
      .sort((a, b) => mealOrder.indexOf(a.mealType) - mealOrder.indexOf(b.mealType));

    const trends = Array.from(dateMap.entries())
      .map(([date, v]) => ({
        date,
        averageRating: Number((v.sum / v.count).toFixed(2)),
        count: v.count
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const topTags = Array.from(tagMap.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count);

    return {
      totalFeedback: total,
      liveCount: records.filter(r => !r.isDemo).length,
      demoCount: records.filter(r => r.isDemo).length,
      averageRating: avgRating,
      positivePercentage: Math.round((positive / total) * 100),
      neutralPercentage: Math.round((neutral / total) * 100),
      negativePercentage: Math.round((negative / total) * 100),
      dishRatings,
      mealRatings,
      trends,
      topTags
    };
  },

  async generateSummaryReport(messId: string, filters: FeedbackFilter = {}): Promise<FeedbackSummaryReport> {
    const records = feedbackService.getFilteredFeedback(messId, filters);
    const analytics = await this.getAnalytics(messId, filters);
    const now = new Date().toISOString();

    if (records.length < 2) {
      return {
        mode: "insufficient-data",
        generatedAt: now,
        totalAnalyzed: records.length,
        title: "Student Feedback Summary — Insufficient Data",
        executiveSummary:
          records.length === 0
            ? "No student feedback records match the current filters yet. Once students submit anonymous dish ratings, this module will summarize strengths, complaints, and menu recommendations."
            : "Only 1 feedback submission matches the current filter. At least 2 feedback records are needed for reliable pattern analysis.",
        mostLikedDishes: [],
        mostDislikedDishes: [],
        commonComplaints: [],
        consistentlyLowRated: [],
        studentSuggestions: records.map(r => r.comments).filter((c): c is string => Boolean(c)),
        dishesToRetain: [],
        dishesNeedingImprovement: [],
        dishesForReplacementReview: [],
        aiRecommendations: ["Collect at least 2–5 student feedback submissions before acting on trends."],
        dataNotes: ["Labeled as Insufficient Data — no synthetic ratings or mock trends generated."]
      };
    }

    const complaintTags = new Set([
      "Too spicy",
      "Too oily",
      "Portion was insufficient",
      "Small portion",
      "Food was not fresh",
      "Not fresh",
      "Quality needs improvement",
      "Needs improvement"
    ]);

    const commonComplaints = analytics.topTags
      .filter(t => complaintTags.has(t.tag) || t.tag.toLowerCase().includes("too ") || t.tag.toLowerCase().includes("improve") || t.tag.toLowerCase().includes("fresh"))
      .map(t => ({ label: t.tag, count: t.count }));

    const mostLiked = analytics.dishRatings
      .filter(d => d.averageRating >= 3.8)
      .slice(0, 5)
      .map(d => ({
        dishName: d.dishName,
        averageRating: d.averageRating,
        count: d.count,
        reason: `Averaged ${d.averageRating}/5 across ${d.count} rating${d.count > 1 ? "s" : ""}${d.topTags.length ? ` (${d.topTags.join(", ")})` : ""}.`
      }));

    const mostDisliked = [...analytics.dishRatings]
      .filter(d => d.averageRating <= 3.2 || d.negativeCount > 0)
      .sort((a, b) => a.averageRating - b.averageRating)
      .slice(0, 5)
      .map(d => ({
        dishName: d.dishName,
        averageRating: d.averageRating,
        count: d.count,
        reason: `Averaged ${d.averageRating}/5 with ${d.negativeCount} low rating${d.negativeCount === 1 ? "" : "s"}${d.topTags.length ? ` — noted: ${d.topTags.join(", ")}` : ""}.`
      }));

    const consistentlyLowRated = analytics.dishRatings
      .filter(d => d.averageRating < 3.0)
      .map(d => ({ dishName: d.dishName, averageRating: d.averageRating, count: d.count }));

    const studentSuggestions = records
      .map(r => r.comments?.trim())
      .filter((c): c is string => Boolean(c && c.length > 0))
      .slice(0, 8);

    const dishesToRetain = mostLiked.map(d => d.dishName);
    const dishesNeedingImprovement = mostDisliked
      .filter(d => d.averageRating >= 2.2)
      .map(d => ({
        dishName: d.dishName,
        suggestion: `Review seasoning, oil level, and serving temperature based on student tags (${d.reason}).`
      }));
    const dishesForReplacementReview = consistentlyLowRated
      .filter(d => d.averageRating < 2.5)
      .map(d => ({
        dishName: d.dishName,
        reason: `Consistently low average rating (${d.averageRating}/5 across ${d.count} submissions). Consider piloting an alternative.`
      }));

    const ruleRecommendations: string[] = [];
    if (mostLiked.length > 0) {
      ruleRecommendations.push(`Retain top-rated dishes (${mostLiked.slice(0, 3).map(d => d.dishName).join(", ")}) in the recurring weekly rotation.`);
    }
    if (commonComplaints.length > 0) {
      ruleRecommendations.push(`Address top recurring complaint "${commonComplaints[0].label}" (${commonComplaints[0].count} mention${commonComplaints[0].count > 1 ? "s" : ""}) with kitchen prep guidelines.`);
    }
    if (dishesForReplacementReview.length > 0) {
      ruleRecommendations.push(`Evaluate alternatives for ${dishesForReplacementReview.map(d => d.dishName).join(", ")} at the next admin menu review.`);
    } else if (mostDisliked.length > 0) {
      ruleRecommendations.push(`Inspect preparation consistency for ${mostDisliked[0].dishName} (avg ${mostDisliked[0].averageRating}/5).`);
    }

    const executiveSummary = `Analyzed ${analytics.totalFeedback} anonymous feedback records (average ${analytics.averageRating}/5; ${analytics.positivePercentage}% positive, ${analytics.negativePercentage}% negative).`;

    let report: FeedbackSummaryReport = {
      mode: "rule-based",
      generatedAt: now,
      totalAnalyzed: analytics.totalFeedback,
      title: "Student Feedback Summary — Statistical & Rule-Based Analysis",
      executiveSummary,
      mostLikedDishes: mostLiked,
      mostDislikedDishes: mostDisliked,
      commonComplaints,
      consistentlyLowRated,
      studentSuggestions,
      dishesToRetain,
      dishesNeedingImprovement,
      dishesForReplacementReview,
      aiRecommendations: ruleRecommendations,
      dataNotes: [
        `Based on ${analytics.totalFeedback} stored feedback records (${analytics.liveCount} live student submissions, ${analytics.demoCount} demonstration records).`,
        "Generated via deterministic statistical rule-based analysis (no external LLM key configured)."
      ]
    };

    const llmAttempt = await generateStructuredInsight<{
      executiveSummary?: string;
      aiRecommendations?: string[];
      dishesNeedingImprovement?: Array<{ dishName: string; suggestion: string }>;
    }>(
      "You are a campus dining analyst for JK Lakshmipat University. Summarize ONLY the provided aggregated mess feedback metrics without inventing dishes, numbers, or complaints. Return JSON with keys: executiveSummary (string), aiRecommendations (string[]), dishesNeedingImprovement (array of {dishName, suggestion}).",
      {
        totalFeedback: analytics.totalFeedback,
        averageRating: analytics.averageRating,
        positivePercentage: analytics.positivePercentage,
        negativePercentage: analytics.negativePercentage,
        dishRatings: analytics.dishRatings,
        commonComplaints,
        studentSuggestions
      }
    );

    if (llmAttempt.usedLlm && llmAttempt.data) {
      report = {
        ...report,
        mode: "ai-generated",
        modelName: llmAttempt.modelName,
        title: "Student Feedback Summary — AI-Generated Analysis",
        executiveSummary: llmAttempt.data.executiveSummary || report.executiveSummary,
        aiRecommendations: llmAttempt.data.aiRecommendations?.length
          ? llmAttempt.data.aiRecommendations
          : report.aiRecommendations,
        dishesNeedingImprovement: llmAttempt.data.dishesNeedingImprovement?.length
          ? llmAttempt.data.dishesNeedingImprovement
          : report.dishesNeedingImprovement,
        dataNotes: [
          `Based on ${analytics.totalFeedback} stored feedback records (${analytics.liveCount} live, ${analytics.demoCount} demo).`,
          `Summarized by ${llmAttempt.provider?.toUpperCase()} (${llmAttempt.modelName}) strictly from aggregated records.`
        ]
      };
    }

    const stored: AIAnalysisReport = {
      id: `rep-fb-${Date.now()}`,
      messId,
      reportType: "feedback",
      mode: report.mode,
      modelName: report.modelName,
      title: report.title,
      summary: report.executiveSummary,
      sections: report as unknown as Record<string, unknown>,
      generatedAt: now
    };
    dbStore.mutate(state => {
      state.aiReports = [stored, ...state.aiReports.slice(0, 29)];
    });

    return report;
  }
};
