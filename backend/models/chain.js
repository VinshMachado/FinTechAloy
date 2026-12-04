import crypto from "crypto";
import mongoose from "mongoose";

function generateSixDigitCode() {
  return String(crypto.randomInt(100000, 1000000));
}

const chainSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      unique: true,
      index: true,
      match: [/^\d{6}$/, "Code must be a 6-digit number"],
    },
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
    BuyerId: {
      type: String,
      required: [true, "BuyerId is required"],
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

chainSchema.pre("validate", async function () {
  if (!this.isNew || this.code) return;

  const ChainModel = this.constructor;
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = generateSixDigitCode();
    const exists = await ChainModel.exists({ code: candidate });
    if (!exists) {
      this.code = candidate;
      return;
    }
  }

  throw new Error("Could not generate a unique 6-digit chain code");
});

export default mongoose.model("Chain", chainSchema);
