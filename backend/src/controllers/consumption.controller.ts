import { Request, Response } from "express";
import { consumptionService } from "../services/consumption.service";
import { wasteAnalysisService } from "../services/wasteAnalysis.service";
import { dbStore } from "../config/store";
import { MealType } from "../types/domain.types";

export async function getWastage(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const records = await consumptionService.getWastageRecords(messId, {
    from: req.query.from ? String(req.query.from) : undefined,
    to: req.query.to ? String(req.query.to) : undefined,
    mealType: (req.query.mealType as MealType | "all") || undefined,
    dishName: req.query.dishName ? String(req.query.dishName) : undefined
  });
  res.json({ success: true, data: { wastage: records } });
}

export async function recordWastage(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const {
    mealId,
    serviceDate,
    mealType,
    dishName,
    preparedQuantity,
    consumedQuantity,
    discardedQuantity,
    unit,
    wastageReason,
    disposalMethod
  } = req.body;
  const record = await consumptionService.recordWastage({
    messId,
    mealId,
    serviceDate: serviceDate || new Date().toISOString().split("T")[0],
    mealType,
    dishName,
    preparedQuantity,
    consumedQuantity,
    discardedQuantity,
    unit: unit || "kg",
    wastageReason,
    disposalMethod
  });
  res.status(201).json({ success: true, data: { record } });
}

export async function updateWastage(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const record = await consumptionService.updateWastage(messId, req.params.id, req.body);
  res.json({ success: true, data: { record } });
}

export async function deleteWastage(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const result = await consumptionService.deleteWastage(messId, req.params.id);
  res.json({ success: true, data: result });
}

export async function getWasteAnalytics(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const analytics = await wasteAnalysisService.getAnalytics(messId, {
    from: req.query.from ? String(req.query.from) : undefined,
    to: req.query.to ? String(req.query.to) : undefined,
    mealType: (req.query.mealType as MealType | "all") || undefined
  });
  res.json({ success: true, data: analytics });
}

export async function getWasteAIAnalysis(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const report = await wasteAnalysisService.generateAIAnalysis(messId);
  res.json({ success: true, data: { report } });
}
