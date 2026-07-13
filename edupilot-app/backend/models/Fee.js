const mongoose = require("mongoose");

const feeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    term: { type: String, required: true },
    totalAmount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ["paid", "partial", "pending", "overdue"], default: "pending" },
    receiptId: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Fee", feeSchema);
