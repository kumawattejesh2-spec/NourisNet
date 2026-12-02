import { dbStore, WastageRecord, AIAnalysisReport } from "../config/store";
import { consumptionService, WastageFilter } from "./consumption.service";
import { feedbackAnalysisService } from "./feedbackAnalysis.service";
import { generateStructuredInsight } from "./ai/llmClient";

function toKgEquivalent(qty: number, unit: string): number {
  if (unit === "g") return qty / 1000;
  if (unit === "portions") return qty * 0.25; // ~250g standard portion estimate for cross-unit aggregation
  return qty; // kg or L
}

export interface WasteAnalysisReport {
  mode: "ai-generated" | "rule-based" | "insufficient-data";
  modelName?: string;
  generatedAt: string;
  recordsAnalyzed: number;
  title: string;
  keyFinding: string;
  highestWasteDishes: Array<{ dishName: string; discardedKg: number; wastePct: number; occurrences: number }>;
  highestWasteMeal: { mealType: string; discardedKg: number; wastePct: number } | null;
  consistentLeftovers: Array<{ dishName: string; avgRemainingPct: number; occurrences: number }>;
  possibleReasons: string[];
  recommendations: Array<{ action: string; rationale: string; targetDish?: string }>;
  disclaimer: string;
}

export const wasteAnalysisService = {
  async getAnalytics(messId: string, filters: WastageFilter = {}) {
    const records: WastageRecord[] = await consumptionService.getWastageRecords(messId, filters);
    const totalRecords = records.length;

    if (totalRecords === 0) {
      return {
        totalRecords: 0,
        liveRecords: 0,
        demoRecords: 0,
        totals: {
          preparedKg: 0,
          consumedKg: 0,
          remainingKg: 0,
          discardedKg: 0,
          estimatedWastePct: 0
        },
        dishWise: [],
        mealWise: [],
        dailyTrends: [],
        weeklyTrends: []
      };
    }

    let preparedKg = 0;
    let consumedKg = 0;
    let remainingKg = 0;
    let discardedKg = 0;

    const dishMap = new Map<string, { preparedKg: number; consumedKg: number; remainingKg: number; discardedKg: number; count: number }>();
    const mealMap = new Map<string, { preparedKg: number; consumedKg: number; remainingKg: number; discardedKg: number; count: number }>();
    const dailyMap = new Map<string, { preparedKg: number; consumedKg: number; discardedKg: number; remainingKg: number }>();

    for (const r of records) {
      const prep = toKgEquivalent(r.preparedQuantity, r.unit);
      const cons = toKgEquivalent(r.consumedQuantity, r.unit);
      const rem = toKgEquivalent(r.remainingQuantity, r.unit);
      const disc = toKgEquivalent(r.discardedQuantity, r.unit);

      preparedKg += prep;
      consumedKg += cons;
      remainingKg += rem;
      discardedKg += disc;

      const dEntry = dishMap.get(r.dishName) || { preparedKg: 0, consumedKg: 0, remainingKg: 0, discardedKg: 0, count: 0 };
      dEntry.preparedKg += prep;
      dEntry.consumedKg += cons;
      dEntry.remainingKg += rem;
      dEntry.discardedKg += disc;
      dEntry.count += 1;
      dishMap.set(r.dishName, dEntry);

      const mEntry = mealMap.get(r.mealType) || { preparedKg: 0, consumedKg: 0, remainingKg: 0, discardedKg: 0, count: 0 };
      mEntry.preparedKg += prep;
      mEntry.consumedKg += cons;
      mEntry.remainingKg += rem;
      mEntry.discardedKg += disc;
      mEntry.count += 1;
      mealMap.set(r.mealType, mEntry);

      const dayEntry = dailyMap.get(r.serviceDate) || { preparedKg: 0, consumedKg: 0, discardedKg: 0, remainingKg: 0 };
      dayEntry.preparedKg += prep;
      dayEntry.consumedKg += cons;
      dayEntry.remainingKg += rem;
      dayEntry.discardedKg += disc;
      dailyMap.set(r.serviceDate, dayEntry);
    }

    const round1 = (n: number) => Number(n.toFixed(1));
    const estimatedWastePct = preparedKg > 0 ? round1((discardedKg / preparedKg) * 100) : 0;

    const dishWise = Array.from(dishMap.entries())
      .map(([dishName, v]) => ({
        dishName,
        preparedKg: round1(v.preparedKg),
        consumedKg: round1(v.consumedKg),
        remainingKg: round1(v.remainingKg),
        discardedKg: round1(v.discardedKg),
        wastePct: v.preparedKg > 0 ? round1((v.discardedKg / v.preparedKg) * 100) : 0,
        occurrences: v.count
      }))
      .sort((a, b) => b.discardedKg - a.discardedKg);

    const mealOrder = ["breakfast", "lunch", "snacks", "dinner"];
    const mealWise = Array.from(mealMap.entries())
      .map(([mealType, v]) => ({
        mealType,
        preparedKg: round1(v.preparedKg),
        consumedKg: round1(v.consumedKg),
        remainingKg: round1(v.remainingKg),
        discardedKg: round1(v.discardedKg),
        wastePct: v.preparedKg > 0 ? round1((v.discardedKg / v.preparedKg) * 100) : 0,
        occurrences: v.count
      }))
      .sort((a, b) => mealOrder.indexOf(a.mealType) - mealOrder.indexOf(b.mealType));

    const dailyTrends = Array.from(dailyMap.entries())
      .map(([date, v]) => ({
        date,
        label: new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" }),
        preparedKg: round1(v.preparedKg),
        consumedKg: round1(v.consumedKg),
        remainingKg: round1(v.remainingKg),
        discardedKg: round1(v.discardedKg),
        wastePct: v.preparedKg > 0 ? round1((v.discardedKg / v.preparedKg) * 100) : 0
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Group daily trends into ISO-like week buckets
    const weekMap = new Map<string, { preparedKg: number; discardedKg: number }>();
    for (const d of dailyTrends) {
      const dt = new Date(`${d.date}T12:00:00`);
      const day = dt.getDay();
      const mon = new Date(dt);
      mon.setDate(dt.getDate() - (day === 0 ? 6 : day - 1));
      const weekKey = `Week of ${mon.toISOString().split("T")[0]}`;
      const cur = weekMap.get(weekKey) || { preparedKg: 0, discardedKg: 0 };
      cur.preparedKg += d.preparedKg;
      cur.discardedKg += d.discardedKg;
      weekMap.set(weekKey, cur);
    }

    const weeklyTrends = Array.from(weekMap.entries()).map(([week, v]) => ({
      week,
      preparedKg: round1(v.preparedKg),
      discardedKg: round1(v.discardedKg),
      wastePct: v.preparedKg > 0 ? round1((v.discardedKg / v.preparedKg) * 100) : 0
    }));

    return {
      totalRecords,
      liveRecords: records.filter(r => !r.isDemo).length,
      demoRecords: records.filter(r => r.isDemo).length,
      totals: {
        preparedKg: round1(preparedKg),
        consumedKg: round1(consumedKg),
        remainingKg: round1(remainingKg),
        discardedKg: round1(discardedKg),
        estimatedWastePct
      },
      dishWise,
      mealWise,
      dailyTrends,
      weeklyTrends
    };
  },

  async generateAIAnalysis(messId: string): Promise<WasteAnalysisReport> {
    const analytics = await this.getAnalytics(messId);
    const fbAnalytics = await feedbackAnalysisService.getAnalytics(messId);
    const now = new Date().toISOString();

    if (analytics.totalRecords < 2) {
      return {
        mode: "insufficient-data",
        generatedAt: now,
        recordsAnalyzed: analytics.totalRecords,
        title: "Food Waste Intelligence — Insufficient Historical Data",
        keyFinding:
          analytics.totalRecords === 0
            ? "No food waste entries have been recorded yet."
            : "Only 1 food waste record exists. At least 2 recorded meal services are needed to identify waste patterns.",
        highestWasteDishes: analytics.dishWise.map(d => ({
          dishName: d.dishName,
          discardedKg: d.discardedKg,
          wastePct: d.wastePct,
          occurrences: d.occurrences
        })),
        highestWasteMeal: analytics.mealWise[0]
          ? { mealType: analytics.mealWise[0].mealType, discardedKg: analytics.mealWise[0].discardedKg, wastePct: analytics.mealWise[0].wastePct }
          : null,
        consistentLeftovers: [],
        possibleReasons: ["Insufficient historical waste entries to separate one-off surplus from recurring trends."],
        recommendations: [
          {
            action: "Continue logging prepared, consumed, remaining, and discarded quantities across meals",
            rationale: "At least 2–5 meal records enable dish-level and meal-level trend comparisons."
          }
        ],
        disclaimer: "AI never removes dishes or changes prep quantities automatically. Admin review is always required."
      };
    }

    const highestDishes = analytics.dishWise.slice(0, 4).map(d => ({
      dishName: d.dishName,
      discardedKg: d.discardedKg,
      wastePct: d.wastePct,
      occurrences: d.occurrences
    }));

    const highestMeal = [...analytics.mealWise].sort((a, b) => b.discardedKg - a.discardedKg)[0] || null;
    const consistentLeftovers = analytics.dishWise
      .filter(d => d.preparedKg > 0 && (d.remainingKg / d.preparedKg) * 100 >= 12)
      .map(d => ({
        dishName: d.dishName,
        avgRemainingPct: Number(((d.remainingKg / d.preparedKg) * 100).toFixed(1)),
        occurrences: d.occurrences
      }));

    const topWasteDish = highestDishes[0];
    const matchingFeedback = topWasteDish
      ? fbAnalytics.dishRatings.find(f => f.dishName.toLowerCase() === topWasteDish.dishName.toLowerCase())
      : undefined;

    const possibleReasons: string[] = [];
    if (matchingFeedback && matchingFeedback.averageRating <= 3.2) {
      possibleReasons.push(
        `Lower student preference for ${topWasteDish.dishName} (average rating ${matchingFeedback.averageRating}/5${matchingFeedback.topTags.length ? `, tagged: ${matchingFeedback.topTags.join(", ")}` : ""}).`
      );
    }
    if (topWasteDish && topWasteDish.wastePct >= 15) {
      possibleReasons.push(`Preparation batch size for ${topWasteDish.dishName} exceeded actual turnout (${topWasteDish.wastePct}% discarded).`);
    }
    if (highestMeal) {
      possibleReasons.push(`${highestMeal.mealType.toUpperCase()} shows the largest cumulative leftovers (${highestMeal.discardedKg} kg discarded, ${highestMeal.wastePct}%).`);
    }
    if (possibleReasons.length === 0) {
      possibleReasons.push("Moderate post-service surplus across recorded meals; minor batch trimming can improve efficiency.");
    }

    const recommendations: Array<{ action: string; rationale: string; targetDish?: string }> = [];
    if (topWasteDish) {
      recommendations.push({
        targetDish: topWasteDish.dishName,
        action: `Review preparation batch size and student ratings for ${topWasteDish.dishName}`,
        rationale: `Recorded ${topWasteDish.discardedKg} kg discarded (${topWasteDish.wastePct}% of ${analytics.dishWise[0].preparedKg} kg prepared).`
      });
    }
    if (consistentLeftovers.length > 0) {
      recommendations.push({
        targetDish: consistentLeftovers[0].dishName,
        action: `Consider reducing next preparation quantity for ${consistentLeftovers[0].dishName} by 10–15% or pairing with lighter sides`,
        rationale: `${consistentLeftovers[0].avgRemainingPct}% remained unconsumed after service.`
      });
    }
    if (highestMeal) {
      recommendations.push({
        action: `Audit attendance estimation and staggered batch cooking during ${highestMeal.mealType}`,
        rationale: `${highestMeal.mealType} accounts for ${highestMeal.discardedKg} kg of total recorded waste.`
      });
    }

    let keyFinding = topWasteDish
      ? `${topWasteDish.dishName} generated the highest discarded food (${topWasteDish.discardedKg} kg, ${topWasteDish.wastePct}% waste rate) across ${analytics.totalRecords} logged services.`
      : `Total recorded waste stands at ${analytics.totals.discardedKg} kg (${analytics.totals.estimatedWastePct}%).`;

    let report: WasteAnalysisReport = {
      mode: "rule-based",
      generatedAt: now,
      recordsAnalyzed: analytics.totalRecords,
      title: "Food Waste Intelligence — Statistical & Rule-Based Report",
      keyFinding,
      highestWasteDishes: highestDishes,
      highestWasteMeal: highestMeal
        ? { mealType: highestMeal.mealType, discardedKg: highestMeal.discardedKg, wastePct: highestMeal.wastePct }
        : null,
      consistentLeftovers,
      possibleReasons,
      recommendations,
      disclaimer:
        "Recommendations are grounded strictly in stored waste and feedback records. AI never removes dishes or alters quantities automatically."
    };

    const llmAttempt = await generateStructuredInsight<{
      keyFinding?: string;
      possibleReasons?: string[];
      recommendations?: Array<{ action: string; rationale: string; targetDish?: string }>;
    }>(
      "You are a sustainability and kitchen waste analyst for JK Lakshmipat University Mess. Analyze ONLY the provided waste and rating statistics. Never invent quantities or claim automatic menu edits. Return JSON: {keyFinding, possibleReasons, recommendations: [{action, rationale, targetDish?}]}",
      {
        totals: analytics.totals,
        dishWise: analytics.dishWise,
        mealWise: analytics.mealWise,
        feedbackDishRatings: fbAnalytics.dishRatings
      }
    );

    if (llmAttempt.usedLlm && llmAttempt.data) {
      report = {
        ...report,
        mode: "ai-generated",
        modelName: llmAttempt.modelName,
        title: "Food Waste Intelligence — AI-Generated Report",
        keyFinding: llmAttempt.data.keyFinding || report.keyFinding,
        possibleReasons: llmAttempt.data.possibleReasons?.length ? llmAttempt.data.possibleReasons : report.possibleReasons,
        recommendations: llmAttempt.data.recommendations?.length ? llmAttempt.data.recommendations : report.recommendations
      };
    }

    const stored: AIAnalysisReport = {
      id: `rep-wst-${Date.now()}`,
      messId,
      reportType: "waste",
      mode: report.mode,
      modelName: report.modelName,
      title: report.title,
      summary: report.keyFinding,
      sections: report as unknown as Record<string, unknown>,
      generatedAt: now
    };
    dbStore.mutate(state => {
      state.aiReports = [stored, ...state.aiReports.slice(0, 29)];
    });

    return report;
  }
};
