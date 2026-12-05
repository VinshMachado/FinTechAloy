import express from "express";
import Chain from "../models/chain.js";
import mongoose from "mongoose";
import chain from "../models/chain.js";
import userSchema from "../models/User.js";
const ChainRouter = express.Router();

//POST /api/chains/add
ChainRouter.post("/add", async (req, res) => {
  try {
    let { amount, chain, productId, productName } = req.body;
    const BuyerId = req.user.id;
    //adding user
    chain = [
      { user: req.user.id, amount: 0 },
      { user: chain[0].user, amount: chain[0].amount },
    ];
    const newChain = await Chain.create({
      BuyerId,
      amount,
      chain,
      productId,
      productName,
    });

    res.status(201).json({
      message: "Chain created successfully",
      data: newChain,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Duplicate chain field" });
    }
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: `Server error ${err.message}` });
  }
});

//GET /api/chains
ChainRouter.get("/", async (req, res) => {
  try {
    const chains = await Chain.find().populate("buyer").populate("chain");
    res.json({
      message: "Chains fetched successfully",
      data: chains,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

ChainRouter.get("/getCode/:chainId", async (req, res) => {
  try {
    const buyerId = req.user?.id || req.user?._id || req.id;
    if (!buyerId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { chainId } = req.params;
    const chain = await Chain.findOne({
      _id: chainId,
      BuyerId: buyerId,
    }).select("code");

    if (!chain) {
      return res.status(404).json({ error: "Chain not found" });
    }

    return res.status(200).json({
      message: "Code fetched successfully",
      data: chain.code,
    });
  } catch (e) {
    return res.status(500).json({ error: `Server error: ${e.message}` });
  }
});

//PUT /api/chains/:id
ChainRouter.put("/:id", async (req, res) => {
  try {
    const { amount, buyer, chain } = req.body;

    const updatedChain = await Chain.findByIdAndUpdate(
      req.params.id,
      { amount, buyer, chain },
      { new: true, runValidators: true },
    );

    if (!updatedChain) {
      return res.status(404).json({ error: "Chain not found" });
    }

    res.json({
      message: "Chain updated successfully",
      data: updatedChain,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid chain ID" });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/chains/:id
ChainRouter.delete("/:id", async (req, res) => {
  try {
    const deletedChain = await Chain.findByIdAndDelete(req.params.id);

    if (!deletedChain) {
      return res.status(404).json({ error: "Chain not found" });
    }

    res.json({
      message: "Chain deleted successfully",
      data: deletedChain,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid chain ID" });
    }
    res.status(500).json({ error: "Server error" });
  }
});

ChainRouter.get("/getforuser", async (req, res) => {
  try {
    const userId = req.id || req.user?.id || req.user?._id;

    console.log("User ID:", userId);

    const records = await Chain.find({
      "chain.user": userId,
    })
      .populate("chain.user", "-password")
      .populate("productId")
      .sort({ createdAt: -1 });

    return res.json({ data: records });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

//Linking Chain
ChainRouter.post("/link", async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id || req.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { chainId, code, amount } = req.body;

    const rawId = chainId ?? code;
    const trimmedId = typeof rawId === "string" ? rawId.trim() : "";

    if (!trimmedId || !mongoose.Types.ObjectId.isValid(trimmedId)) {
      return res.status(400).json({ error: "Valid chainId is required" });
    }

    const stepAmount = Number(amount ?? 0);

    if (!Number.isFinite(stepAmount) || stepAmount < 0) {
      return res.status(400).json({ error: "Amount must be 0 or greater" });
    }

    const updatedChain = await Chain.findById(trimmedId);

    if (!updatedChain) {
      return res.status(404).json({ error: "Chain not found" });
    }

    updatedChain.chain.push({
      user: code,
      amount: stepAmount,
    });
    if (updatedChain.chain.length > 1) {
      updatedChain.chain;
      updatedChain.chain.map((ele) => {
        if (ele.user == userId) {
          ele.amount -= stepAmount;
        }
      });

      await updatedChain.save();
    }

    await updatedChain.save();

    return res.status(200).json({
      message: "Linked to chain successfully",
      data: updatedChain,
    });
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: err.message });
    }

    return res.status(500).json({ error: `Server error ${err.message}` });
  }
});
ChainRouter.post("/verify", async (req, res) => {
  try {
    const rawId = req.body?.ChainId ?? req.body?.chainId;
    const chainId = typeof rawId === "string" ? rawId.trim() : "";
    const code = req.body?.code;
    const uid = req.user?.id || req.user?._id || req.id;

    if (!uid) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!chainId || !mongoose.Types.ObjectId.isValid(chainId)) {
      return res.status(400).json({ error: "Valid ChainId is required" });
    }

    const chain = await Chain.findById(chainId);
    if (!chain) {
      return res.status(404).json({ error: "Chain not found" });
    }

    if (String(code) !== String(chain.code)) {
      return res.status(400).json({ error: "Invalid chain code" });
    }

    const buyer = await userSchema.findById(uid);
    if (!buyer) {
      return res.status(404).json({ error: "User not found" });
    }

    buyer.balance = (buyer.balance ?? 0) - chain.amount;
    await buyer.save();

    for (const ele of chain.chain) {
      const participant = await userSchema.findById(ele.user);
      if (participant) {
        participant.balance = (participant.balance ?? 0) + ele.amount;
        participant.successful += 1;
        await participant.save();
      }
    }

    const deletedChain = await Chain.findByIdAndDelete(chain._id);

    return res.status(200).json({
      message: "Verification Success",
      data: deletedChain,
    });
  } catch (err) {
    return res.status(500).json({ error: `Server error: ${err.message}` });
  }
});

ChainRouter.get("/:id", async (req, res) => {
  try {
    const chain = await Chain.findById(req.params.id)
      .populate("buyer")
      .populate("chain");

    if (!chain) {
      return res.status(404).json({ error: "Chain not found" });
    }

    res.json({
      message: "Chain fetched successfully",
      data: chain,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid chain ID" });
    }
    res.status(500).json({ error: "Server error" });
  }
});

export default ChainRouter;
