const mongoose = require("mongoose");

const marksSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: String, required: true },
    examType: {
      type: String,
      enum: ["unit_test", "mid_term", "practical", "viva", "assignment", "project", "final_exam"],
      required: true,
    },
    marksObtained: { type: Number, required: true, min: 0 },
    maxMarks: { type: Number, required: true, min: 1 },
    term: { type: String, default: "Term 1" },
    enteredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

marksSchema.virtual("percentage").get(function () {
  return this.maxMarks ? Number(((this.marksObtained / this.maxMarks) * 100).toFixed(2)) : 0;
});
marksSchema.set("toJSON", { virtuals: true });
marksSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Marks", marksSchema);
