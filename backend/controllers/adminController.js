import { validationResult } from "express-validator";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Attendance from "../models/Attendance.js";
import { safeUser } from "../utils/token.js";

export async function dashboard(req, res, next) {
  try {
    const [students, teachers, courses, attendance] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "teacher" }),
      Course.countDocuments(),
      Attendance.countDocuments()
    ]);
    res.json({ success: true, data: { students, teachers, courses, attendance } });
  } catch (err) { next(err); }
}

export async function listUsers(req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users.map(safeUser) });
  } catch (err) { next(err); }
}

export async function createUser(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    const { name, email, password, role } = req.body;
    if (!["teacher", "student"].includes(role)) {
      return res.status(400).json({ success: false, message: "Admin can create teacher or student accounts only" });
    }
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ success: false, message: "Email already exists" });
    const user = await User.create({ name, email, password, role });
    res.status(201).json({ success: true, message: `${role} account created`, data: safeUser(user) });
  } catch (err) { next(err); }
}
