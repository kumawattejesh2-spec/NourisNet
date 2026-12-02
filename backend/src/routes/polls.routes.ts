import { Router } from "express";
import { getPollsOverview } from "../controllers/polls.controller";
const router = Router();
router.get("/", getPollsOverview);
export default router;
