import { RecommendedDish, RecommendationFactor } from "./types";
export function explainRecommendation(dishes: RecommendedDish[]): { explanation: string; factors: RecommendationFactor[] } {
  const factors: RecommendationFactor[] = [
    { key: "feedback", label: "Student feedback", impact: 0.45, detail: "Ratings contribute to dish ranking when available." },
    { key: "inventory", label: "Inventory", impact: 0.25, detail: "Dishes marked unavailable are excluded." },
    { key: "weather", label: "Weather", impact: 0.15, detail: "Weather suitability is treated as a soft signal." },
    { key: "history", label: "Historical waste", impact: 0.15, detail: "A higher recent waste ratio reduces the score." }
  ];
  const names = dishes.slice(0, 3).map((dish) => dish.name);
  return {
    explanation: names.length
      ? `Suggested because ${names.join(", ")} ranked well against the available feedback, inventory, weather and history inputs. An administrator must review and approve this menu.`
      : "No suitable dishes were available in the supplied candidate list.",
    factors
  };
}
