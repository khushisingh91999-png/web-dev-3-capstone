import { Router } from "express";
import { body } from "express-validator";
import { listCourses, createCourse, updateCourse, deleteCourse } from "../controllers/courseController.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();
router.use(protect);
router.get("/", allowRoles("admin", "teacher", "student"), listCourses);
router.post("/", allowRoles("admin"),
  body("title").trim().notEmpty(),
  body("code").trim().notEmpty(),
  body("teacher").notEmpty(),
  createCourse
);
router.put("/:id", allowRoles("admin"), updateCourse);
router.delete("/:id", allowRoles("admin"), deleteCourse);
export default router;
