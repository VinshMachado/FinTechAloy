import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, "Amount is required"],
    },
    type: {
      type: String,
      enum: ["debit", "credit"],
      required: [true, "Type is required"],
      trim: true,
    },
    UserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    OtherUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Other user is required"],
    },
    chainId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chain",
      required: [true, "Other user is required"],
    },
  },
  { timestamps: true },
);

export default mongoose.model("Transaction", transactionSchema);
