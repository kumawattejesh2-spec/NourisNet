import { Router } from "express";
import { getAnnouncements, createAnnouncement } from "../controllers/announcement.controller";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";

const router = Router();
router.get("/", authenticate, getAnnouncements);
router.post("/", authenticate, authorize("mess_admin"), createAnnouncement);
export default router;
