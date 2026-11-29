import { validationResult } from "express-validator";
import mongoose from "mongoose";
import Attendance from "../models/Attendance.js";
import User from "../models/User.js";
import Course from "../models/Course.js";

export async function listAttendance(req, res, next) {
  try {
    const records = await Attendance.find()
      .populate("student", "name email")
      .populate("course", "title code")
      .populate("markedBy", "name role")
      .sort({ date: -1 });
    res.json({ success: true, count: records.length, data: records });
  } catch (err) { next(err); }
}

export async function myAttendance(req, res, next) {
  try {
    const records = await Attendance.find({ student: req.user._id })
      .populate("course", "title code")
      .populate("markedBy", "name")
      .sort({ date: -1 });
    res.json({ success: true, count: records.length, data: records });
  } catch (err) { next(err); }
}

export async function createAttendance(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    const { student, course, date, status, remarks = "" } = req.body;
    if (!mongoose.isValidObjectId(student) || !mongoose.isValidObjectId(course)) {
      return res.status(400).json({ success: false, message: "Valid student and course IDs are required" });
    }
    const [studentUser, courseDoc] = await Promise.all([
      User.findOne({ _id: student, role: "student" }), Course.findById(course)
    ]);
    if (!studentUser) return res.status(400).json({ success: false, message: "Student not found" });
    if (!courseDoc) return res.status(400).json({ success: false, message: "Course not found" });
    const record = await Attendance.create({
      student, course, date: new Date(date), status, remarks, markedBy: req.user._id
    });
    const populated = await record.populate([
      { path: "student", select: "name email" },
      { path: "course", select: "title code" },
      { path: "markedBy", select: "name role" }
    ]);
    res.status(201).json({ success: true, message: "Attendance recorded successfully", data: populated });
  } catch (err) { next(err); }
}

export async function updateAttendance(req, res, next) {
  try {
    const updates = {};
    ["status", "remarks"].forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    if (req.body.date !== undefined) updates.date = new Date(req.body.date);
    const record = await Attendance.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate("student", "name email").populate("course", "title code").populate("markedBy", "name role");
    if (!record) return res.status(404).json({ success: false, message: "Attendance record not found" });
    res.json({ success: true, message: "Attendance updated successfully", data: record });
  } catch (err) { next(err); }
}
