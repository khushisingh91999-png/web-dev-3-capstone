import { Router } from "express";
import { body } from "express-validator";
import { dashboard, listUsers, createUser } from "../controllers/adminController.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();
router.use(protect, allowRoles("admin"));
router.get("/dashboard", dashboard);
router.get("/users", listUsers);
router.post("/users",
  body("name").trim().notEmpty(),
  body("email").isEmail().normalizeEmail(),
  body("password").isLength({ min: 8 }),
  body("role").isIn(["teacher", "student"]),
  createUser
);
export default router;
