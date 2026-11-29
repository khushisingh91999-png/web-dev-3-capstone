import { validationResult } from "express-validator";
import mongoose from "mongoose";
import Course from "../models/Course.js";
import User from "../models/User.js";

export async function listCourses(req, res, next) {
  try {
    const courses = await Course.find().populate("teacher", "name email").sort({ title: 1 });
    res.json({ success: true, count: courses.length, data: courses });
  } catch (err) { next(err); }
}

export async function createCourse(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    const { title, code, description = "", teacher } = req.body;
    if (!mongoose.isValidObjectId(teacher)) return res.status(400).json({ success: false, message: "Valid teacher ID is required" });
    const teacherUser = await User.findOne({ _id: teacher, role: "teacher" });
    if (!teacherUser) return res.status(400).json({ success: false, message: "Selected teacher does not exist" });
    const course = await Course.create({ title, code, description, teacher });
    const populated = await course.populate("teacher", "name email");
    res.status(201).json({ success: true, message: "Course created successfully", data: populated });
  } catch (err) { next(err); }
}

export async function updateCourse(req, res, next) {
  try {
    const updates = {};
    ["title", "code", "description"].forEach(key => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });
    if (req.body.teacher !== undefined) {
      if (!mongoose.isValidObjectId(req.body.teacher)) return res.status(400).json({ success: false, message: "Invalid teacher ID" });
      const t = await User.findOne({ _id: req.body.teacher, role: "teacher" });
      if (!t) return res.status(400).json({ success: false, message: "Teacher not found" });
      updates.teacher = req.body.teacher;
    }
    const course = await Course.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).populate("teacher", "name email");
    if (!course) return res.status(404).json({ success: false, message: "Course not found" });
    res.json({ success: true, message: "Course updated successfully", data: course });
  } catch (err) { next(err); }
}

export async function deleteCourse(req, res, next) {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: "Course not found" });
    res.json({ success: true, message: "Course deleted successfully" });
  } catch (err) { next(err); }
}
