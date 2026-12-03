import mongoose from "mongoose";

const chainSchema = new mongoose.Schema(
  {
    productId: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Product",
      required: [true, "Product is required"],
    },
    productName: {
      type: String,

      required: [true, "ProdName is required"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
    },
    chain: {
      type: [
        {
          user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
          },
          amount: {
            type: Number,
            required: true,
            min: 0,
          },
        },
      ],
      required: [true, "Chain is required"],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "Chain must contain at least one entry",
      },
    },
  },
  { timestamps: true },
);

export default mongoose.model("Chain", chainSchema);
