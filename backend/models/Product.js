import mongoose from "mongoose";
import User from "./User.js";
const productSchema = new mongoose.Schema(
  {
    ProductName: {
      type: String,
      required: [true, "ProductName is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "description is required"],
      trim: true,
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [false, "sellerId is required"],
    },
    price: {
      type: Number,
      required: [true, "price is required"],
      min: [0, "price cannot be negative"],
    },
  },
  { timestamps: true },
);

export default mongoose.model("Product", productSchema);
