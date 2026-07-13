// Populates the database with a demo admin, teacher, and student plus a few
// marks/attendance records so the frontend has something to display.
// Run with: npm run seed

require("dotenv").config();
const connectDB = require("../config/db");
const User = require("../models/User");
const Marks = require("../models/Marks");
const Attendance = require("../models/Attendance");

const run = async () => {
  await connectDB();

  await Promise.all([User.deleteMany({}), Marks.deleteMany({}), Attendance.deleteMany({})]);

  const admin = await User.create({
    name: "Admin User",
    email: "admin@edupilot.ai",
    password: "password123",
    role: "admin",
  });

  const teacher = await User.create({
    name: "Mrs. Sharma",
    email: "teacher@edupilot.ai",
    password: "password123",
    role: "teacher",
    subjects: ["Math", "Science"],
    experienceYears: 8,
  });

  const student = await User.create({
    name: "Aarav Gupta",
    email: "student@edupilot.ai",
    password: "password123",
    role: "student",
    className: "10-A",
    rollNumber: "10A-21",
  });

  const subjects = ["Math", "Science", "English"];
  const examTypes = ["unit_test", "mid_term", "final_exam"];
  const marksDocs = [];
  subjects.forEach((subject) => {
    examTypes.forEach((examType, idx) => {
      marksDocs.push({
        student: student._id,
        subject,
        examType,
        marksObtained: 55 + idx * 12 + Math.floor(Math.random() * 10),
        maxMarks: 100,
        term: "Term 1",
        enteredBy: teacher._id,
      });
    });
  });
  await Marks.insertMany(marksDocs);

  const attendanceDocs = [];
  for (let i = 1; i <= 20; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    attendanceDocs.push({
      student: student._id,
      date,
      status: i % 6 === 0 ? "absent" : i % 4 === 0 ? "late" : "present",
      method: "manual",
      subject: "General",
      markedBy: teacher._id,
    });
  }
  await Attendance.insertMany(attendanceDocs);

  console.log("Seed complete. Demo logins (password: password123):");
  console.log(`  Admin:   ${admin.email}`);
  console.log(`  Teacher: ${teacher.email}`);
  console.log(`  Student: ${student.email}`);
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
