const Attendance = require("../models/Attendance");

// @route POST /api/attendance   (teacher/admin marks attendance, single or bulk)
const markAttendance = async (req, res) => {
  try {
    const { records } = req.body; // [{ student, date, status, subject, method }]
    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: "records array is required" });
    }

    const ops = records.map((r) => ({
      updateOne: {
        filter: { student: r.student, date: r.date, subject: r.subject || "General" },
        update: {
          $set: {
            status: r.status,
            method: r.method || "manual",
            markedBy: req.user._id,
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(ops);
    res.status(201).json({ message: `Attendance recorded for ${records.length} entr${records.length === 1 ? "y" : "ies"}` });
  } catch (err) {
    res.status(500).json({ message: "Failed to mark attendance", error: err.message });
  }
};

// @route GET /api/attendance/:studentId
const getStudentAttendance = async (req, res) => {
  const { from, to, subject } = req.query;
  const filter = { student: req.params.studentId };
  if (subject) filter.subject = subject;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }

  const records = await Attendance.find(filter).sort({ date: -1 });

  const totalDays = records.length;
  const presentDays = records.filter((r) => r.status === "present").length;
  const lateDays = records.filter((r) => r.status === "late").length;
  const absentDays = records.filter((r) => r.status === "absent").length;
  const percent = totalDays ? Number((((presentDays + lateDays) / totalDays) * 100).toFixed(1)) : 100;

  res.json({ records, summary: { totalDays, presentDays, lateDays, absentDays, percent } });
};

// @route GET /api/attendance/:studentId/heatmap?month=2026-07
const getAttendanceHeatmap = async (req, res) => {
  const { month } = req.query; // format YYYY-MM
  const start = month ? new Date(`${month}-01`) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const end = new Date(start.getFullYear(), start.getMonth() + 1, 0);

  const records = await Attendance.find({
    student: req.params.studentId,
    date: { $gte: start, $lte: end },
  }).select("date status -_id");

  res.json(records);
};

module.exports = { markAttendance, getStudentAttendance, getAttendanceHeatmap };
