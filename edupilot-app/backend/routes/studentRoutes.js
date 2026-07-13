const express = require("express");
const {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentDashboard,
} = require("../controllers/studentController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.get("/", authorize("admin", "teacher"), getStudents);
router.post("/", authorize("admin"), createStudent);
router.get("/:id", getStudentById);
router.put("/:id", authorize("admin"), updateStudent);
router.delete("/:id", authorize("admin"), deleteStudent);
router.get("/:id/dashboard", getStudentDashboard);

module.exports = router;
