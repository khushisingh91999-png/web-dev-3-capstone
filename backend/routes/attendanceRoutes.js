import { Router } from "express";
import { body } from "express-validator";
import { listAttendance, myAttendance, createAttendance, updateAttendance } from "../controllers/attendanceController.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();
router.get("/my", protect, allowRoles("student"), myAttendance);
router.get("/", protect, allowRoles("admin", "teacher"), listAttendance);
router.post("/", protect, allowRoles("admin", "teacher"),
  body("student").notEmpty(),
  body("course").notEmpty(),
  body("date").isISO8601(),
  body("status").isIn(["present", "absent", "late"]),
  createAttendance
);
router.put("/:id", protect, allowRoles("admin", "teacher"), updateAttendance);
export default router;
