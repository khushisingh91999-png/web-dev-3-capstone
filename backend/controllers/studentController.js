import User from "../models/User.js";
import { safeUser } from "../utils/token.js";

export async function listStudents(req, res, next) {
  try {
    const students = await User.find({ role: "student" }).sort({ name: 1 });
    res.json({
      success: true,
      count: students.length,
      data: students.map(safeUser)
    });
  } catch (err) {
    next(err);
  }
}

export async function createStudent(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long."
      });
    }

    const existingUser = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    const student = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: "student"
    });

    res.status(201).json({
      success: true,
      message: "Student created successfully.",
      data: safeUser(student)
    });
  } catch (err) {
    next(err);
  }
}