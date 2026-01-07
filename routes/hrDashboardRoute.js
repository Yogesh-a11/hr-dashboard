import { Router } from "express";
import { getDashboardCounts } from "../controllers/hrDashboardController.js";

const router = Router();

router.get("/dashboard", getDashboardCounts)

export default router