import mongoose from "mongoose";

const chainSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, "Amount is required"],
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Buyer is required"],
    },
    chain: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      required: [true, "Chain is required"],
    },
  },
  { timestamps: true },
);

export default mongoose.model("Chain", chainSchema);