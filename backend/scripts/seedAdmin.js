import dotenv from "dotenv";
dotenv.config();
import connectDB from "../config/db.js";
import User from "../models/User.js";

try {
  await connectDB();
  const email = "admin@example.com";
  const existing = await User.findOne({ email });
  if (existing) {
    console.log("Admin already exists. No changes made.");
  } else {
    await User.create({
      name: "System Administrator",
      email,
      password: "Admin@12345",
      role: "admin"
    });
    console.log("Admin created: admin@example.com / Admin@12345");
    console.log("Change the password after first login.");
  }
  process.exit(0);
} catch (error) {
  console.error("Could not seed admin:", error.message);
  process.exit(1);
}
