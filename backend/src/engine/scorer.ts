import { DEFAULT_ENGINE_CONFIG } from "./config";
import { DishCandidate } from "./types";
import { feedbackScore } from "./feedbackAnalyzer";
import { weatherScore } from "./weatherAnalyzer";
import { inventoryScore } from "./inventoryChecker";
import { historyScore } from "./historyAnalyzer";

export function scoreDish(dish: DishCandidate): number {
  const c = DEFAULT_ENGINE_CONFIG;
  return Number((
    feedbackScore(dish) * c.ratingWeight +
    inventoryScore(dish) * c.inventoryWeight +
    weatherScore(dish) * c.weatherWeight +
    historyScore(dish) * c.wasteWeight
  ).toFixed(3));
}
