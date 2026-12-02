import { Router } from "express";
import { getTodayMenu, getWeeklyMenu, getAllDishes } from "../controllers/menu.controller";
import { submitAnonymousFeedback, getPublicFeedbackSummary } from "../controllers/feedback.controller";
import { feedbackRateLimiter } from "../middleware/rateLimiter";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.get("/menu/today", asyncHandler(getTodayMenu));
router.get("/menu/weekly", asyncHandler(getWeeklyMenu));
router.get("/dishes", asyncHandler(getAllDishes));
router.post("/feedback", feedbackRateLimiter, asyncHandler(submitAnonymousFeedback));
router.get("/feedback/summary", asyncHandler(getPublicFeedbackSummary));

export default router;
