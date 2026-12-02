import { Router } from "express";
import { getWastage, recordWastage, updateWastage, deleteWastage, getWasteAnalytics, getWasteAIAnalysis } from "../controllers/consumption.controller";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
router.use(authenticate, authorize("mess_admin"));
router.get("/wastage", asyncHandler(getWastage));
router.post("/wastage", asyncHandler(recordWastage));
router.put("/wastage/:id", asyncHandler(updateWastage));
router.delete("/wastage/:id", asyncHandler(deleteWastage));
router.get("/wastage/analytics", asyncHandler(getWasteAnalytics));
router.get("/wastage/ai-analysis", asyncHandler(getWasteAIAnalysis));

export default router;
