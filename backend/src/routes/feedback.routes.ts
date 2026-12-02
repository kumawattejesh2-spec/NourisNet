import { Router } from "express";
import {
  submitAnonymousFeedback,
  getPublicFeedbackSummary,
  getMessFeedback,
  getFeedbackAnalytics,
  getFeedbackAISummary
} from "../controllers/feedback.controller";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";
import { feedbackRateLimiter } from "../middleware/rateLimiter";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
router.post("/public", feedbackRateLimiter, asyncHandler(submitAnonymousFeedback));
router.get("/summary", asyncHandler(getPublicFeedbackSummary));
router.get("/", authenticate, authorize("mess_admin"), asyncHandler(getMessFeedback));
router.get("/analytics", authenticate, authorize("mess_admin"), asyncHandler(getFeedbackAnalytics));
router.get("/ai-summary", authenticate, authorize("mess_admin"), asyncHandler(getFeedbackAISummary));

export default router;
