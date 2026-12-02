import mongoose from "mongoose";
import User from "./User.js";
const productSchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: [true, "productId is required"],
      unique: true,
      trim: true,
    },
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
      required: [true, "sellerId is required"],
    },
  },
  { timestamps: true },
);

export default mongoose.model("Product", productSchema);
