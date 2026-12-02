import { DishCandidate } from "./types";
export function feedbackScore(dish: DishCandidate): number {
  return dish.averageRating == null ? 0.6 : Math.max(0, Math.min(1, dish.averageRating / 5));
}
