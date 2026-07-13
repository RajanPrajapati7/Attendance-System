const express = require("express");
const {
  markAttendance,
  getStudentAttendance,
  getAttendanceHeatmap,
} = require("../controllers/attendanceController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.post("/", authorize("admin", "teacher"), markAttendance);
router.get("/:studentId", getStudentAttendance);
router.get("/:studentId/heatmap", getAttendanceHeatmap);

module.exports = router;
