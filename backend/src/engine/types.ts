export interface DishCandidate {
  id: string;
  name: string;
  category: string;
  averageRating?: number;       // 1..5, optional
  inventoryAvailable?: boolean;
  weatherSuitability?: number;  // 0..1 soft modifier
  recentWasteRatio?: number;    // 0..1
}
export interface EngineInput {
  mealType: "breakfast" | "lunch" | "snacks" | "dinner";
  expectedStudents: number;
  candidates: DishCandidate[];
}
export interface RecommendationFactor { key: string; label: string; detail: string; impact: number; }
export interface RecommendedDish extends DishCandidate { score: number; estimatedPortions: number; }
export interface EngineOutput {
  engineType: "rule-based";
  dishes: RecommendedDish[];
  explanation: string;
  factors: RecommendationFactor[];
  limitations: string[];
}
