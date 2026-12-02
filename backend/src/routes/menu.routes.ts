import { Router } from "express";
import { getTodayMenu, getWeeklyMenu, getAllDishes, createMeal, updateMeal, deleteMeal } from "../controllers/menu.controller";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
router.get("/today", asyncHandler(getTodayMenu));
router.get("/weekly", asyncHandler(getWeeklyMenu));
router.get("/dishes", asyncHandler(getAllDishes));
router.post("/", authenticate, authorize("mess_admin"), asyncHandler(createMeal));
router.put("/:id", authenticate, authorize("mess_admin"), asyncHandler(updateMeal));
router.delete("/:id", authenticate, authorize("mess_admin"), asyncHandler(deleteMeal));

export default router;
