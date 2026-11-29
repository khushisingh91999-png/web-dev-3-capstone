import { Router } from "express";
import {
  listStudents,
  createStudent
} from "../controllers/studentController.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();

router.get("/", protect, allowRoles("admin", "teacher"), listStudents);

router.post("/", protect, allowRoles("admin"), createStudent);

export default router;