import { Router } from "express";
import { getMessAnalytics } from "../controllers/analytics.controller";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
router.get("/mess", authenticate, authorize("mess_admin"), asyncHandler(getMessAnalytics));
export default router;
