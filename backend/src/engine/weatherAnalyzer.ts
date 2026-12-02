import { DishCandidate } from "./types";
export function weatherScore(dish: DishCandidate): number {
  // Weather is a soft signal, never a hard menu rule.
  return Math.max(0, Math.min(1, dish.weatherSuitability ?? 0.5));
}
