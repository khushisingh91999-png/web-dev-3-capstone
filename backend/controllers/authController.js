import { validationResult } from "express-validator";
import User from "../models/User.js";
import { createToken, safeUser } from "../utils/token.js";

export async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ success: false, message: "Email is already registered" });
    const user = await User.create({ name, email, password, role: "student" });
    res.status(201).json({
      success: true, message: "Student registered successfully",
      data: { user: safeUser(user), token: createToken(user) }
    });
  } catch (err) { next(err); }
}

export async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    res.json({ success: true, message: "Login successful", data: { user: safeUser(user), token: createToken(user) } });
  } catch (err) { next(err); }
}

export function me(req, res) {
  res.json({ success: true, data: { user: safeUser(req.user) } });
}
