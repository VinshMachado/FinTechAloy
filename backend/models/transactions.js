import mongoose from "mongoose";
const productSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, 0],
      unique: true,
      trim: true,
    },
    type: {
      type: "debit" || "credit",
      required: [true, "Type  is required"],
      trim: true,
    },
    UserId: {
      type: String[{ type: String, trim: true }],
      required: [true, "User is required"],
      trim: true,
    },
    OtherUser: {
      type: String[{ type: String, trim: true }],
      required: [true, "User is required"],
      trim: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
