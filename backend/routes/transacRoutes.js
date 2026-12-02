import express from "express";
import Transaction from "../models/transactions.js";

const TransactionRouter = express.Router();

//POST /api/transactions/add
TransactionRouter.post("/add", async (req, res) => {
  try {
    const { amount, type, UserId, OtherUser, chainId } = req.body;

    const transaction = await Transaction.create({
      amount,
      type,
      UserId,
      OtherUser,
      chainId,
    });

    res.status(201).json({
      message: "Transaction created successfully",
      data: transaction,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Duplicate transaction field" });
    }
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: "Server error" });
  }
});

//GET /api/transactions  (optional filters: ?userId=...&type=debit|credit)
TransactionRouter.get("/", async (req, res) => {
  try {
    const { userId, type } = req.query;
    const filter = {};
    if (userId) filter.$or = [{ UserId: userId }, { OtherUser: userId }];
    if (type) filter.type = type;

    const transactions = await Transaction.find(filter)
      .populate("UserId")
      .populate("OtherUser")
      .sort({ createdAt: -1 });

    res.json({
      message: "Transactions fetched successfully",
      data: transactions,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid query parameter" });
    }
    res.status(500).json({ error: "Server error" });
  }
});

//GET /api/transactions/:id
TransactionRouter.get("/:id", async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate("UserId")
      .populate("OtherUser");

    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    res.json({
      message: "Transaction fetched successfully",
      data: transaction,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid transaction ID" });
    }
    res.status(500).json({ error: "Server error" });
  }
});

//PUT /api/transactions/:id
TransactionRouter.put("/:id", async (req, res) => {
  try {
    const { amount, type, UserId, OtherUser } = req.body;

    const updatedTransaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { amount, type, UserId, OtherUser },
      { new: true, runValidators: true },
    );

    if (!updatedTransaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    res.json({
      message: "Transaction updated successfully",
      data: updatedTransaction,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid transaction ID" });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/transactions/:id
TransactionRouter.delete("/:id", async (req, res) => {
  try {
    const deletedTransaction = await Transaction.findByIdAndDelete(
      req.params.id,
    );

    if (!deletedTransaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    res.json({
      message: "Transaction deleted successfully",
      data: deletedTransaction,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid transaction ID" });
    }
    res.status(500).json({ error: "Server error" });
  }
});

export default TransactionRouter;
