import { DishCandidate, RecommendedDish } from "./types";
import { scoreDish } from "./scorer";
import { estimateDemand } from "./demandEstimator";
import { estimatePortions } from "./quantityEstimator";

export function composeMenu(candidates: DishCandidate[], expectedStudents: number): RecommendedDish[] {
  return candidates
    .filter((dish) => dish.inventoryAvailable !== false)
    .map((dish) => {
      const score = scoreDish(dish);
      const demand = estimateDemand(expectedStudents);
      return { ...dish, score, estimatedPortions: estimatePortions(demand) };
    })
    .sort((a, b) => b.score - a.score);
}
