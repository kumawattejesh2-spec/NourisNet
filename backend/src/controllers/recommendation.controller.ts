import { Request, Response } from "express";
import { menuRecommendationService } from "../services/menuRecommendation.service";
import { dbStore } from "../config/store";
import { MealType } from "../types/domain.types";

export async function getRecommendations(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const mealType = (req.query.mealType as MealType) || "lunch";
  const serviceDate = req.query.serviceDate ? String(req.query.serviceDate) : undefined;
  const expectedStudents = req.query.expectedStudents ? Number(req.query.expectedStudents) : 420;
  const result = await menuRecommendationService.generateMenuRecommendations(
    messId,
    mealType,
    serviceDate,
    expectedStudents
  );
  res.json({ success: true, data: result });
}

export async function getRecommendationHistory(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const history = await menuRecommendationService.getHistory(messId);
  res.json({ success: true, data: { history } });
}

export async function decideRecommendation(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const { decision, adminNote, dishes } = req.body;
  const record = await menuRecommendationService.decideRecommendation(
    messId,
    req.params.id,
    decision,
    adminNote,
    dishes
  );
  res.json({ success: true, data: { recommendation: record } });
}
