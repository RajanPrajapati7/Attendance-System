const express = require("express");
const { addMarks, getStudentMarks, generateResult } = require("../controllers/marksController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.post("/", authorize("admin", "teacher"), addMarks);
router.get("/:studentId", getStudentMarks);
router.get("/:studentId/result", generateResult);

module.exports = router;
