const User = require("../models/User");
const Attendance = require("../models/Attendance");
const Marks = require("../models/Marks");
const Assignment = require("../models/Assignment");
const Fee = require("../models/Fee");

// @route GET /api/students  (admin, teacher)
const getStudents = async (req, res) => {
  const filter = { role: "student" };
  if (req.query.className) filter.className = req.query.className;
  if (req.query.search) filter.name = { $regex: req.query.search, $options: "i" };

  const students = await User.find(filter).select("-password").sort({ name: 1 });
  res.json(students);
};

// @route GET /api/students/:id
const getStudentById = async (req, res) => {
  const student = await User.findOne({ _id: req.params.id, role: "student" }).select("-password");
  if (!student) return res.status(404).json({ message: "Student not found" });
  res.json(student);
};

// @route POST /api/students (admin only)
const createStudent = async (req, res) => {
  try {
    const student = await User.create({ ...req.body, role: "student" });
    res.status(201).json(student.toSafeObject());
  } catch (err) {
    res.status(400).json({ message: "Could not create student", error: err.message });
  }
};

// @route PUT /api/students/:id
const updateStudent = async (req, res) => {
  const student = await User.findOneAndUpdate(
    { _id: req.params.id, role: "student" },
    { $set: req.body },
    { new: true, runValidators: true }
  ).select("-password");
  if (!student) return res.status(404).json({ message: "Student not found" });
  res.json(student);
};

// @route DELETE /api/students/:id
const deleteStudent = async (req, res) => {
  const student = await User.findOneAndDelete({ _id: req.params.id, role: "student" });
  if (!student) return res.status(404).json({ message: "Student not found" });
  res.json({ message: "Student removed" });
};

// @route GET /api/students/:id/dashboard
// Aggregates everything the student dashboard needs in one call
const getStudentDashboard = async (req, res) => {
  const studentId = req.params.id;

  const [attendanceRecords, marksRecords, assignments, fees] = await Promise.all([
    Attendance.find({ student: studentId }),
    Marks.find({ student: studentId }),
    Assignment.find({ className: req.query.className || undefined }),
    Fee.find({ student: studentId }),
  ]);

  const totalDays = attendanceRecords.length;
  const presentDays = attendanceRecords.filter((a) => a.status !== "absent").length;
  const attendancePercent = totalDays ? Math.round((presentDays / totalDays) * 100) : 100;

  const totalObtained = marksRecords.reduce((sum, m) => sum + m.marksObtained, 0);
  const totalMax = marksRecords.reduce((sum, m) => sum + m.maxMarks, 0);
  const overallPercent = totalMax ? Number(((totalObtained / totalMax) * 100).toFixed(2)) : 0;
  const gpa = Number((overallPercent / 100 * 10).toFixed(2)); // simple 10-point scale mapping

  const pendingAssignments = assignments.filter(
    (a) => !a.submissions.some((s) => String(s.student) === String(studentId))
  ).length;

  const pendingFees = fees
    .filter((f) => f.status !== "paid")
    .reduce((sum, f) => sum + (f.totalAmount - f.paidAmount), 0);

  res.json({
    attendancePercent,
    overallPercent,
    gpa,
    pendingAssignments,
    pendingFees,
    latestMarks: marksRecords.slice(-5).reverse(),
    upcomingDeadlines: assignments
      .filter((a) => new Date(a.deadline) > new Date())
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
      .slice(0, 5),
  });
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentDashboard,
};
