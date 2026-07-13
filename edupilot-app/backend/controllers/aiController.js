const Marks = require("../models/Marks");
const Attendance = require("../models/Attendance");

// These AI features are implemented as transparent, explainable rules over the
// student's own data. Swap the logic inside each function for a call to an
// LLM (OpenAI/Gemini) if you want generated language instead of templated text.

const average = (nums) => (nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0);

// @route GET /api/ai/study-coach/:studentId
const studyCoach = async (req, res) => {
  const marks = await Marks.find({ student: req.params.studentId });
  if (marks.length === 0) return res.json({ message: "Not enough data yet. Add some marks first." });

  const bySubject = {};
  marks.forEach((m) => {
    if (!bySubject[m.subject]) bySubject[m.subject] = [];
    bySubject[m.subject].push((m.marksObtained / m.maxMarks) * 100);
  });

  const suggestions = Object.entries(bySubject).map(([subject, percents]) => {
    const avg = Number(average(percents).toFixed(1));
    let advice;
    if (avg < 50) advice = `${subject} is weak (avg ${avg}%). Practice for at least 1 hour daily.`;
    else if (avg < 75) advice = `${subject} is moderate (avg ${avg}%). Revise weekly to push into the strong range.`;
    else advice = `${subject} is strong (avg ${avg}%). Keep up the current routine.`;
    return { subject, average: avg, advice };
  });

  res.json({ suggestions });
};

// @route GET /api/ai/exam-predictor/:studentId
const examPredictor = async (req, res) => {
  const marks = await Marks.find({ student: req.params.studentId });
  if (marks.length === 0) return res.json({ message: "Not enough data yet." });

  const percents = marks.map((m) => (m.marksObtained / m.maxMarks) * 100);
  const currentPerformance = Number(average(percents).toFixed(1));

  // Simple trend: compare the most recent third of records to the rest
  const sorted = [...marks].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const recentSlice = sorted.slice(-Math.max(1, Math.ceil(sorted.length / 3)));
  const recentPercents = recentSlice.map((m) => (m.marksObtained / m.maxMarks) * 100);
  const recentAvg = average(recentPercents);
  const trend = recentAvg - currentPerformance;

  const predictedFinal = Math.min(100, Number((currentPerformance + trend * 0.5).toFixed(1)));
  const passProbability = Math.min(99, Math.max(1, Math.round(predictedFinal)));

  res.json({
    currentPerformance,
    predictedFinal,
    predictedGrade:
      predictedFinal >= 90 ? "A+" : predictedFinal >= 80 ? "A" : predictedFinal >= 70 ? "B+" :
      predictedFinal >= 60 ? "B" : predictedFinal >= 50 ? "C" : predictedFinal >= 40 ? "D" : "F",
    passProbability: `${passProbability}%`,
  });
};

// @route GET /api/ai/weak-subjects/:studentId
const weakSubjects = async (req, res) => {
  const marks = await Marks.find({ student: req.params.studentId });
  const bySubject = {};
  marks.forEach((m) => {
    if (!bySubject[m.subject]) bySubject[m.subject] = [];
    bySubject[m.subject].push((m.marksObtained / m.maxMarks) * 100);
  });

  const classification = Object.entries(bySubject).map(([subject, percents]) => {
    const avg = average(percents);
    const level = avg < 50 ? "Weak" : avg < 75 ? "Medium" : "Strong";
    return { subject, average: Number(avg.toFixed(1)), level };
  });

  res.json(classification);
};

// @route GET /api/ai/attendance-risk/:studentId
const attendanceRisk = async (req, res) => {
  const records = await Attendance.find({ student: req.params.studentId });
  const total = records.length;
  const present = records.filter((r) => r.status !== "absent").length;
  const percent = total ? (present / total) * 100 : 100;

  const REQUIRED_PERCENT = 75; // typical institutional minimum
  const atRisk = percent < REQUIRED_PERCENT;

  let classesNeeded = 0;
  if (atRisk && total > 0) {
    // Solve for x: (present + x) / (total + x) >= REQUIRED_PERCENT/100
    const r = REQUIRED_PERCENT / 100;
    classesNeeded = Math.ceil((r * total - present) / (1 - r));
  }

  res.json({
    attendancePercent: Number(percent.toFixed(1)),
    atRisk,
    message: atRisk
      ? `Attendance shortage risk. Attend the next ${classesNeeded} class(es) consecutively to reach ${REQUIRED_PERCENT}%.`
      : "Attendance is healthy.",
  });
};

// @route GET /api/ai/career-suggestion/:studentId
const careerSuggestion = async (req, res) => {
  const marks = await Marks.find({ student: req.params.studentId });
  const bySubject = {};
  marks.forEach((m) => {
    if (!bySubject[m.subject]) bySubject[m.subject] = [];
    bySubject[m.subject].push((m.marksObtained / m.maxMarks) * 100);
  });

  const avgOf = (names) => {
    const vals = names.flatMap((n) => bySubject[n] || []);
    return vals.length ? average(vals) : 0;
  };

  const scores = {
    Engineering: avgOf(["Math", "Physics", "Computer Science"]),
    Medical: avgOf(["Biology", "Chemistry", "Physics"]),
    Commerce: avgOf(["Accounts", "Economics", "Business Studies"]),
    Arts: avgOf(["English", "History", "Political Science"]),
    "Data Science": avgOf(["Math", "Computer Science", "Statistics"]),
  };

  const ranked = Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .map(([stream, score]) => ({ stream, score: Number(score.toFixed(1)) }));

  res.json({ ranked, topSuggestion: ranked[0]?.stream || "Not enough data" });
};

// @route POST /api/ai/doubt-assistant  { question }
// Optional: proxies to OpenAI if OPENAI_API_KEY is set, otherwise returns a stub response.
const doubtAssistant = async (req, res) => {
  const { question } = req.body;
  if (!question) return res.status(400).json({ message: "question is required" });

  if (!process.env.OPENAI_API_KEY) {
    return res.json({
      answer:
        "AI Doubt Assistant is not connected to an LLM yet. Set OPENAI_API_KEY (or swap in Gemini) in the backend .env to enable live answers.",
    });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a helpful study assistant for school and college students. Keep answers concise and clear." },
          { role: "user", content: question },
        ],
      }),
    });
    const data = await response.json();
    res.json({ answer: data.choices?.[0]?.message?.content || "No answer generated." });
  } catch (err) {
    res.status(500).json({ message: "AI request failed", error: err.message });
  }
};

module.exports = {
  studyCoach,
  examPredictor,
  weakSubjects,
  attendanceRisk,
  careerSuggestion,
  doubtAssistant,
};
