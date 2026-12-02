import { Router } from "express";
import { getRecommendations, getRecommendationHistory, decideRecommendation } from "../controllers/recommendation.controller";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
router.use(authenticate, authorize("mess_admin"));
router.get("/", asyncHandler(getRecommendations));
router.get("/history", asyncHandler(getRecommendationHistory));
router.patch("/:id/decision", asyncHandler(decideRecommendation));

export default router;
