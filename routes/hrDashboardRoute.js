import { Router } from "express";
import { getDashboardCounts, getPendingLeaveRequests, rejectOrAcceptLeaveRequest } from "../controllers/hrDashboardController.js";

const router = Router();

router.get("/dashboard", getDashboardCounts)
router.get("/pending-leave-requests", getPendingLeaveRequests)
router.post("/leave-request/:id", rejectOrAcceptLeaveRequest)

export default router