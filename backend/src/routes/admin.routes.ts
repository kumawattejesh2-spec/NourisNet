import { Router } from "express";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";
import { asyncHandler } from "../utils/asyncHandler";
import {
  getAdminMenu,
  getAllDishes,
  createDish,
  updateDish,
  deleteDish,
  createMeal,
  updateMeal,
  deleteMeal
} from "../controllers/menu.controller";
import {
  getMessFeedback,
  getFeedbackAnalytics,
  getFeedbackAISummary
} from "../controllers/feedback.controller";
import {
  getAdminWeatherForecast,
  getAdminWeatherInsights
} from "../controllers/weather.controller";
import {
  getWastage,
  recordWastage,
  updateWastage,
  deleteWastage,
  getWasteAnalytics,
  getWasteAIAnalysis
} from "../controllers/consumption.controller";
import {
  getRecommendations,
  getRecommendationHistory,
  decideRecommendation
} from "../controllers/recommendation.controller";
import { getReportsOverview, exportReportCsv } from "../controllers/reports.controller";
import { getMessAnalytics } from "../controllers/analytics.controller";
import { getAdminSettings, updateAdminSettings } from "../controllers/admin.controller";

const router = Router();

// Every /api/admin/* route requires authenticated mess_admin
router.use(authenticate, authorize("mess_admin"));

// Dashboard & overview analytics
router.get("/analytics", asyncHandler(getMessAnalytics));

// Menu & Dish management
router.get("/menu", asyncHandler(getAdminMenu));
router.post("/menu", asyncHandler(createMeal));
router.put("/menu/:id", asyncHandler(updateMeal));
router.delete("/menu/:id", asyncHandler(deleteMeal));
router.get("/dishes", asyncHandler(getAllDishes));
router.post("/dishes", asyncHandler(createDish));
router.put("/dishes/:id", asyncHandler(updateDish));
router.delete("/dishes/:id", asyncHandler(deleteDish));

// Feedback intelligence
router.get("/feedback", asyncHandler(getMessFeedback));
router.get("/feedback/analytics", asyncHandler(getFeedbackAnalytics));
router.get("/feedback/ai-summary", asyncHandler(getFeedbackAISummary));
router.post("/feedback/ai-summary", asyncHandler(getFeedbackAISummary));

// Weather intelligence
router.get("/weather/forecast", asyncHandler(getAdminWeatherForecast));
router.get("/weather/insights", asyncHandler(getAdminWeatherInsights));

// Waste management & AI waste analysis
router.get("/waste", asyncHandler(getWastage));
router.post("/waste", asyncHandler(recordWastage));
router.put("/waste/:id", asyncHandler(updateWastage));
router.delete("/waste/:id", asyncHandler(deleteWastage));
router.get("/waste/analytics", asyncHandler(getWasteAnalytics));
router.get("/waste/ai-analysis", asyncHandler(getWasteAIAnalysis));

// AI Recommendations & approval decisions
router.get("/recommendations", asyncHandler(getRecommendations));
router.post("/recommendations/generate", asyncHandler(getRecommendations));
router.get("/recommendations/history", asyncHandler(getRecommendationHistory));
router.patch("/recommendations/:id/decision", asyncHandler(decideRecommendation));

// Reports & exports
router.get("/reports/overview", asyncHandler(getReportsOverview));
router.get("/reports/weekly", asyncHandler(getReportsOverview));
router.get("/reports/export", asyncHandler(exportReportCsv));

// Mess settings
router.get("/settings", asyncHandler(getAdminSettings));
router.put("/settings", asyncHandler(updateAdminSettings));

export default router;
