import { menuRecommendationService } from "./menuRecommendation.service";
import { MealType } from "../types/domain.types";

export const recommendationService = {
  async getRecommendations(messId: string, mealType: MealType = "lunch", serviceDate?: string) {
    return menuRecommendationService.generateMenuRecommendations(messId, mealType, serviceDate);
  }
};
