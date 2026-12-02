import { Router } from "express";
import { getPreferences, updatePreferences, updateProfile, getDiningActivity } from "../controllers/student.controller";
import { authenticate } from "../middleware/authenticate";

const router = Router();
router.get("/preferences", authenticate, getPreferences);
router.put("/preferences", authenticate, updatePreferences);
router.put("/profile", authenticate, updateProfile);
router.get("/activity", authenticate, getDiningActivity);

export default router;
