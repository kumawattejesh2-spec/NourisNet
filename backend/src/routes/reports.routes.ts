import { Router } from "express";
import { getReportsOverview, exportReportCsv } from "../controllers/reports.controller";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
router.use(authenticate, authorize("mess_admin"));
router.get("/", asyncHandler(getReportsOverview));
router.get("/export", asyncHandler(exportReportCsv));
export default router;
