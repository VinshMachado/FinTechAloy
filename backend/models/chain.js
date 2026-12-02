import mongoose from "mongoose";
const productSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, 0],
      unique: true,
      trim: true,
    },
    buyer: {
      type: String,
      required: [true, "ProductName is required"],
      trim: true,
    },
    chain: {
      type: String[{ type: String, trim: true }],
      required: [true, "description is required"],
      trim: true,
    },
  },
  { timestamps: true },
);
module.exports = mongoose.model("Product", productSchema);
