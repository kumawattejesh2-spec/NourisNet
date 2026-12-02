import { Request, Response } from "express";
import { analyticsService } from "../services/analytics.service";
import { dbStore } from "../config/store";

export async function getMessAnalytics(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const data = await analyticsService.getMessAnalytics(messId);
  res.json({ success: true, data });
}
