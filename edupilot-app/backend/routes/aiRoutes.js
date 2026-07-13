const express = require("express");
const {
  studyCoach,
  examPredictor,
  weakSubjects,
  attendanceRisk,
  careerSuggestion,
  doubtAssistant,
} = require("../controllers/aiController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.get("/study-coach/:studentId", studyCoach);
router.get("/exam-predictor/:studentId", examPredictor);
router.get("/weak-subjects/:studentId", weakSubjects);
router.get("/attendance-risk/:studentId", attendanceRisk);
router.get("/career-suggestion/:studentId", careerSuggestion);
router.post("/doubt-assistant", doubtAssistant);

module.exports = router;
