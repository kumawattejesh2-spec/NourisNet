import { dbStore, RecommendationHistory, RecommendationSuggestion } from "../config/store";
import { generateRecommendation } from "../engine";
import { DishCandidate } from "../engine/types";
import { MealType } from "../types/domain.types";
import { feedbackAnalysisService } from "./feedbackAnalysis.service";
import { weatherIntelligenceService } from "./weatherIntelligence.service";
import { wasteAnalysisService } from "./wasteAnalysis.service";
import { AppError } from "../utils/AppError";

export const menuRecommendationService = {
  async generateMenuRecommendations(
    messId: string,
    mealType: MealType = "lunch",
    serviceDate?: string,
    expectedStudents = 420
  ) {
    const targetDate = serviceDate || new Date().toISOString().split("T")[0];
    const dishes = dbStore.get("dishes").filter(d => d.mealCategories?.includes(mealType) ?? true);
    const inventory = dbStore.get("inventory").filter(i => i.messId === messId);

    const [fbAnalytics, wxReport, wasteAnalytics] = await Promise.all([
      feedbackAnalysisService.getAnalytics(messId),
      weatherIntelligenceService.getWeatherInsights(messId),
      wasteAnalysisService.getAnalytics(messId)
    ]);

    const todayForecast = wxReport.forecast?.daily.find(d => d.date === targetDate) || wxReport.forecast?.daily[0];
    const weatherCondition: "hot" | "rainy" | "cool" | "normal" = todayForecast
      ? todayForecast.tempMaxC >= 33
        ? "hot"
        : todayForecast.precipitationProbability >= 40
          ? "rainy"
          : todayForecast.tempMinC <= 14
            ? "cool"
            : "normal"
      : "normal";

    const candidates: DishCandidate[] = dishes.map(d => {
      const fbDish = fbAnalytics.dishRatings.find(r => r.dishName.toLowerCase() === d.name.toLowerCase());
      const averageRating = fbDish ? fbDish.averageRating : undefined;

      let inventoryAvailable = true;
      if (d.name.toLowerCase().includes("paneer")) {
        const paneerInv = inventory.find(i => i.name.toLowerCase().includes("paneer"));
        if (paneerInv && paneerInv.quantity <= 8) inventoryAvailable = false;
      }

      const wasteDish = wasteAnalytics.dishWise.find(w => w.dishName.toLowerCase() === d.name.toLowerCase());
      const recentWasteRatio = wasteDish ? Math.min(1, wasteDish.wastePct / 100) : 0.04;

      let weatherSuitability = 0.75;
      const tags = (d.dietaryTags || []).join(" ").toLowerCase();
      if (weatherCondition === "hot") {
        if (tags.includes("cooling") || tags.includes("hydrating") || tags.includes("light")) weatherSuitability = 0.96;
        else if (d.name.toLowerCase().includes("samosa") || d.name.toLowerCase().includes("halwa")) weatherSuitability = 0.45;
      } else if (weatherCondition === "rainy" || weatherCondition === "cool") {
        if (tags.includes("comfort") || d.name.toLowerCase().includes("dal") || d.name.toLowerCase().includes("chai") || d.name.toLowerCase().includes("paratha")) {
          weatherSuitability = 0.94;
        }
      }

      return {
        id: d.id,
        name: d.name,
        category: d.category,
        averageRating,
        inventoryAvailable,
        weatherSuitability,
        recentWasteRatio
      };
    });

    const output = generateRecommendation({
      mealType,
      expectedStudents,
      candidates
    });

    // Build concrete, data-grounded explanations per dish & operational signal
    const suggestions: RecommendationSuggestion[] = [];

    for (const d of dishes) {
      const fbDish = fbAnalytics.dishRatings.find(r => r.dishName.toLowerCase() === d.name.toLowerCase());
      const wasteDish = wasteAnalytics.dishWise.find(w => w.dishName.toLowerCase() === d.name.toLowerCase());

      if (fbDish && fbDish.averageRating < 3.0) {
        suggestions.push({
          id: `sug-fb-${d.id}`,
          targetDish: d.name,
          text: `Review or replace ${d.name} in ${mealType} rotation`,
          reason: `Rated ${fbDish.averageRating}/5 across ${fbDish.count} student submission(s)${fbDish.topTags.length ? ` (${fbDish.topTags.join(", ")})` : ""}.`,
          metric: `${fbDish.averageRating}/5`
        });
      }
      if (wasteDish && wasteDish.wastePct >= 15) {
        suggestions.push({
          id: `sug-wst-${d.id}`,
          targetDish: d.name,
          text: `Consider reducing preparation quantity for ${d.name}`,
          reason: `Waste rate reached ${wasteDish.wastePct}% (${wasteDish.discardedKg} kg discarded out of ${wasteDish.preparedKg} kg prepared).`,
          metric: `${wasteDish.wastePct}% waste`
        });
      }
    }

    if (wxReport.available && wxReport.suggestions.length > 0) {
      suggestions.push({
        id: `sug-wx-${Date.now()}`,
        text: wxReport.suggestions[0].text,
        reason: `${wxReport.headline}: ${wxReport.suggestions[0].reason}`,
        metric: todayForecast ? `${todayForecast.tempMaxC}°C` : undefined
      });
    }

    const paneerInv = inventory.find(i => i.name.toLowerCase().includes("paneer"));
    if (paneerInv && paneerInv.quantity <= paneerInv.reorderLevel) {
      suggestions.push({
        id: "sug-inv-paneer",
        text: `Replenish ${paneerInv.name} stock before scheduling paneer mains`,
        reason: `Current stock is ${paneerInv.quantity} ${paneerInv.unit}, below reorder level of ${paneerInv.reorderLevel} ${paneerInv.unit}.`,
        metric: `${paneerInv.quantity} ${paneerInv.unit}`
      });
    }

    const recommendationRecord: RecommendationHistory = {
      id: `rec-menu-${Date.now()}`,
      messId,
      category: "menu",
      mealType,
      serviceDate: targetDate,
      title: `${mealType.toUpperCase()} Menu Recommendation (${targetDate})`,
      summary: output.explanation,
      dishes: output.dishes.slice(0, 6),
      suggestions,
      score: output.dishes.length
        ? Number((output.dishes.reduce((a, b) => a + b.score, 0) / output.dishes.length).toFixed(2))
        : 0.75,
      explanation: `${output.explanation} Weather context: ${weatherCondition} (${todayForecast ? `${todayForecast.tempMinC}°C–${todayForecast.tempMaxC}°C` : "forecast unavailable"}).`,
      factors: output.factors,
      mode: "rule-based",
      status: "pending",
      createdAt: new Date().toISOString()
    };

    dbStore.mutate(state => {
      state.recommendations = [recommendationRecord, ...state.recommendations.slice(0, 49)];
    });

    return {
      recommendation: recommendationRecord,
      engineType: output.engineType,
      weatherContext: { condition: weatherCondition, forecast: todayForecast || null },
      limitations: output.limitations
    };
  },

  async getHistory(messId: string) {
    return dbStore.get("recommendations").filter(r => r.messId === messId);
  },

  async decideRecommendation(
    messId: string,
    id: string,
    decision: "accepted" | "rejected" | "modified",
    adminNote?: string,
    dishes?: any[]
  ) {
    let updated: RecommendationHistory | null = null;
    dbStore.mutate(state => {
      const idx = state.recommendations.findIndex(r => r.id === id && r.messId === messId);
      if (idx !== -1) {
        state.recommendations[idx] = {
          ...state.recommendations[idx],
          status: decision,
          adminNote: adminNote?.trim() || state.recommendations[idx].adminNote,
          dishes: dishes ?? state.recommendations[idx].dishes,
          decidedAt: new Date().toISOString()
        };
        updated = state.recommendations[idx];
      }
    });
    if (!updated) throw new AppError("Recommendation record not found", 404, "NOT_FOUND");
    return updated;
  }
};
