import { Request, Response } from "express";
import { feedbackService } from "../services/feedback.service";
import { feedbackAnalysisService } from "../services/feedbackAnalysis.service";
import { dbStore } from "../config/store";
import { MealType } from "../types/domain.types";

function parseFilters(req: Request) {
  return {
    from: req.query.from ? String(req.query.from) : undefined,
    to: req.query.to ? String(req.query.to) : undefined,
    dish: req.query.dish ? String(req.query.dish) : undefined,
    mealType: (req.query.mealType as MealType | "all") || undefined,
    rating: req.query.rating ? Number(req.query.rating) : undefined
  };
}

export async function submitAnonymousFeedback(req: Request, res: Response) {
  const { anonymousKey, mealId, dishId, dishName, feedbackScope, rating, quickTags, comments } = req.body;
  const result = await feedbackService.submitAnonymousFeedback({
    anonymousKey,
    mealId,
    dishId,
    dishName,
    feedbackScope,
    rating: Number(rating),
    quickTags,
    comments,
    messId: dbStore.getPrimaryMessId()
  });
  res.status(201).json({ success: true, data: { feedback: result } });
}

export async function getPublicFeedbackSummary(_req: Request, res: Response) {
  const summary = await feedbackService.getPublicFeedbackSummary(dbStore.getPrimaryMessId());
  res.json({ success: true, data: summary });
}

export async function getMessFeedback(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const feedback = await feedbackService.getFeedback(messId, parseFilters(req));
  res.json({ success: true, data: { feedback } });
}

export async function getFeedbackAnalytics(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const analytics = await feedbackAnalysisService.getAnalytics(messId, parseFilters(req));
  res.json({ success: true, data: analytics });
}

export async function getFeedbackAISummary(req: Request, res: Response) {
  const messId = req.user?.messId || dbStore.getPrimaryMessId();
  const report = await feedbackAnalysisService.generateSummaryReport(messId, parseFilters(req));
  res.json({ success: true, data: { report } });
}
