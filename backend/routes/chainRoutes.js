import express from "express";
import Chain from "../models/chain.js";

const ChainRouter = express.Router();

//POST /api/chains/add
ChainRouter.post("/add", async (req, res) => {
  try {
    let { amount, chain, productId, productName } = req.body;

    //adding user
    chain = [
      { user: req.user.id, amount: 0 },
      { user: chain[0].user, amount: chain[0].amount },
    ];
    const newChain = await Chain.create({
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

//GET /api/chains/:id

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
