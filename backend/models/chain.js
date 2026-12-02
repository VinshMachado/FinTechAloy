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
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "ProductName is required"],
    },
    chain: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      required: [true, "description is required"],
      trim: true,
    },
  },
  { timestamps: true },
);
module.exports = mongoose.model("Product", productSchema);
