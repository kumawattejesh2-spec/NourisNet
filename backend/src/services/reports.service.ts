import { dbStore } from "../config/store";
import { feedbackService, FeedbackFilter } from "./feedback.service";
import { feedbackAnalysisService } from "./feedbackAnalysis.service";
import { weatherIntelligenceService } from "./weatherIntelligence.service";
import { wasteAnalysisService } from "./wasteAnalysis.service";
import { consumptionService } from "./consumption.service";

export const reportsService = {
  async getOverview(messId: string, filters: { from?: string; to?: string } = {}) {
    const fbFilter: FeedbackFilter = { from: filters.from, to: filters.to };
    const [
      feedbackAnalytics,
      feedbackSummary,
      weatherInsights,
      wasteAnalytics,
      wasteAI,
      wasteRecords,
      feedbackRecords
    ] = await Promise.all([
      feedbackAnalysisService.getAnalytics(messId, fbFilter),
      feedbackAnalysisService.generateSummaryReport(messId, fbFilter),
      weatherIntelligenceService.getWeatherInsights(messId),
      wasteAnalysisService.getAnalytics(messId, { from: filters.from, to: filters.to }),
      wasteAnalysisService.generateAIAnalysis(messId),
      consumptionService.getWastageRecords(messId, { from: filters.from, to: filters.to }),
      feedbackService.getFeedback(messId, fbFilter)
    ]);

    const meals = dbStore.get("meals").filter(m => {
      if (m.messId !== messId) return false;
      if (filters.from && m.serviceDate < filters.from) return false;
      if (filters.to && m.serviceDate > filters.to) return false;
      return true;
    });

    const recommendationsHistory = dbStore
      .get("recommendations")
      .filter(r => r.messId === messId);

    // Combine dish performance from ratings + waste
    const dishPerfMap = new Map<string, { dishName: string; avgRating: number | null; ratingCount: number; preparedKg: number; discardedKg: number; wastePct: number }>();
    for (const d of feedbackAnalytics.dishRatings) {
      dishPerfMap.set(d.dishName, {
        dishName: d.dishName,
        avgRating: d.averageRating,
        ratingCount: d.count,
        preparedKg: 0,
        discardedKg: 0,
        wastePct: 0
      });
    }
    for (const w of wasteAnalytics.dishWise) {
      const existing = dishPerfMap.get(w.dishName) || {
        dishName: w.dishName,
        avgRating: null,
        ratingCount: 0,
        preparedKg: 0,
        discardedKg: 0,
        wastePct: 0
      };
      existing.preparedKg = w.preparedKg;
      existing.discardedKg = w.discardedKg;
      existing.wastePct = w.wastePct;
      dishPerfMap.set(w.dishName, existing);
    }

    return {
      generatedAt: new Date().toISOString(),
      filters,
      studentFeedbackReport: {
        analytics: feedbackAnalytics,
        aiSummary: feedbackSummary,
        recentCount: feedbackRecords.length
      },
      dishPerformanceReport: Array.from(dishPerfMap.values()),
      weatherIntelligenceReport: weatherInsights,
      foodWasteReport: {
        analytics: wasteAnalytics,
        aiAnalysis: wasteAI,
        recordsCount: wasteRecords.length
      },
      weeklyMenuPerformance: {
        totalMeals: meals.length,
        publishedMeals: meals.filter(m => m.status === "published").length,
        draftMeals: meals.filter(m => m.status === "draft").length,
        mealsByType: ["breakfast", "lunch", "snacks", "dinner"].map(type => ({
          mealType: type,
          count: meals.filter(m => m.mealType === type).length
        }))
      },
      aiRecommendationsHistory: recommendationsHistory
    };
  },

  async exportCsv(
    messId: string,
    reportType: "feedback" | "waste" | "dish-performance" | "recommendations",
    filters: { from?: string; to?: string } = {}
  ): Promise<{ filename: string; csv: string }> {
    const escapeCsv = (val: unknown) => {
      const str = String(val ?? "");
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const toCsv = (headers: string[], rows: unknown[][]) =>
      [headers.map(escapeCsv).join(","), ...rows.map(r => r.map(escapeCsv).join(","))].join("\n");

    const stamp = new Date().toISOString().split("T")[0];

    if (reportType === "feedback") {
      const records = await feedbackService.getFeedback(messId, { from: filters.from, to: filters.to });
      const csv = toCsv(
        ["Date", "Meal Type", "Dish", "Scope", "Rating", "Tags", "Comment", "Record Type"],
        records.map(r => [
          r.serviceDate || r.createdAt.split("T")[0],
          r.mealType || "",
          r.dishName || "",
          r.feedbackScope,
          r.rating,
          (r.quickTags || []).join("; "),
          r.comments || "",
          r.isDemo ? "Demonstration" : "Live"
        ])
      );
      return { filename: `nourishnet-feedback-report-${stamp}.csv`, csv };
    }

    if (reportType === "waste") {
      const records = await consumptionService.getWastageRecords(messId, { from: filters.from, to: filters.to });
      const csv = toCsv(
        ["Date", "Meal Type", "Dish", "Prepared", "Consumed", "Remaining", "Discarded", "Unit", "Waste %", "Disposal", "Reason"],
        records.map(r => [
          r.serviceDate,
          r.mealType,
          r.dishName,
          r.preparedQuantity,
          r.consumedQuantity,
          r.remainingQuantity,
          r.discardedQuantity,
          r.unit,
          r.wastePercentage,
          r.disposalMethod || "discarded",
          r.wastageReason || ""
        ])
      );
      return { filename: `nourishnet-waste-report-${stamp}.csv`, csv };
    }

    if (reportType === "recommendations") {
      const recs = dbStore.get("recommendations").filter(r => r.messId === messId);
      const csv = toCsv(
        ["Date", "Category", "Meal Type", "Title", "Mode", "Status", "Admin Note", "Summary"],
        recs.map(r => [
          r.serviceDate,
          r.category,
          r.mealType || "",
          r.title,
          r.mode,
          r.status,
          r.adminNote || "",
          r.summary
        ])
      );
      return { filename: `nourishnet-ai-recommendations-${stamp}.csv`, csv };
    }

    const overview = await this.getOverview(messId, filters);
    const csv = toCsv(
      ["Dish Name", "Avg Rating", "Rating Count", "Prepared (kg eq)", "Discarded (kg eq)", "Waste %"],
      overview.dishPerformanceReport.map(d => [
        d.dishName,
        d.avgRating ?? "N/A",
        d.ratingCount,
        d.preparedKg,
        d.discardedKg,
        d.wastePct
      ])
    );
    return { filename: `nourishnet-dish-performance-${stamp}.csv`, csv };
  }
};
