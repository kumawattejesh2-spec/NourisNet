import { DishCandidate } from "./types";
export function historyScore(dish: DishCandidate): number {
  const waste = Math.max(0, Math.min(1, dish.recentWasteRatio ?? 0.2));
  return 1 - waste;
}
