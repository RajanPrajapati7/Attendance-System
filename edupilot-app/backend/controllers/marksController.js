const Marks = require("../models/Marks");

const gradeFromPercent = (percent) => {
  if (percent >= 90) return "A+";
  if (percent >= 80) return "A";
  if (percent >= 70) return "B+";
  if (percent >= 60) return "B";
  if (percent >= 50) return "C";
  if (percent >= 40) return "D";
  return "F";
};

// @route POST /api/marks  (teacher uploads marks, single or bulk)
const addMarks = async (req, res) => {
  try {
    const { records } = req.body; // [{ student, subject, examType, marksObtained, maxMarks, term }]
    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: "records array is required" });
    }
    const docs = records.map((r) => ({ ...r, enteredBy: req.user._id }));
    const inserted = await Marks.insertMany(docs);
    res.status(201).json(inserted);
  } catch (err) {
    res.status(500).json({ message: "Failed to add marks", error: err.message });
  }
};

// @route GET /api/marks/:studentId
const getStudentMarks = async (req, res) => {
  const { term, subject } = req.query;
  const filter = { student: req.params.studentId };
  if (term) filter.term = term;
  if (subject) filter.subject = subject;

  const records = await Marks.find(filter).sort({ subject: 1, createdAt: 1 });
  res.json(records);
};

// @route GET /api/marks/:studentId/result?term=Term%201
// One-click result generation: percentage, grade, rank inputs, GPA
const generateResult = async (req, res) => {
  const { term } = req.query;
  const filter = { student: req.params.studentId };
  if (term) filter.term = term;

  const records = await Marks.find(filter);
  if (records.length === 0) {
    return res.status(404).json({ message: "No marks found for this student/term" });
  }

  const bySubject = {};
  records.forEach((r) => {
    if (!bySubject[r.subject]) bySubject[r.subject] = { obtained: 0, max: 0 };
    bySubject[r.subject].obtained += r.marksObtained;
    bySubject[r.subject].max += r.maxMarks;
  });

  const subjectResults = Object.entries(bySubject).map(([subject, v]) => {
    const percent = Number(((v.obtained / v.max) * 100).toFixed(2));
    return { subject, obtained: v.obtained, max: v.max, percent, grade: gradeFromPercent(percent) };
  });

  const totalObtained = records.reduce((s, r) => s + r.marksObtained, 0);
  const totalMax = records.reduce((s, r) => s + r.maxMarks, 0);
  const overallPercent = Number(((totalObtained / totalMax) * 100).toFixed(2));
  const gpa = Number((overallPercent / 100 * 10).toFixed(2));

  res.json({
    term: term || "All Terms",
    subjectResults,
    overallPercent,
    overallGrade: gradeFromPercent(overallPercent),
    gpa,
  });
};

module.exports = { addMarks, getStudentMarks, generateResult };
