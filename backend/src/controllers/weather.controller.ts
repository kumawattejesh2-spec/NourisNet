import { Request, Response } from "express";
import { weatherIntelligenceService } from "../services/weatherIntelligence.service";
import { dbStore } from "../config/store";

export async function getPublicWeather(req: Request, res: Response) {
  const messId = dbStore.getPrimaryMessId();
  const force = req.query.refresh === "true";
  const result = await weatherIntelligenceService.getForecast(messId, force);
  res.json({ success: true, data: result });
}

export async function getAdminWeatherForecast(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const force = req.query.refresh === "true";
  const result = await weatherIntelligenceService.getForecast(messId, force);
  res.json({ success: true, data: result });
}

export async function getAdminWeatherInsights(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const insights = await weatherIntelligenceService.getWeatherInsights(messId);
  res.json({ success: true, data: insights });
}
