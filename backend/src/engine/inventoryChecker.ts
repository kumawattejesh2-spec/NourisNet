import { DishCandidate } from "./types";
export function inventoryScore(dish: DishCandidate): number {
  return dish.inventoryAvailable === false ? 0 : 1;
}
