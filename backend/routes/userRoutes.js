import express from "express";
import User from "../models/User.js";
import mongoose from "mongoose";
import { ChromaClient } from "chromadb";
import { SentenceTransformersEmbeddingFunction } from "@chroma-core/sentence-transformer";

const UserRouter = express.Router();

//POST /api/users/isloggedin
UserRouter.get("/isloggedin", async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      message: "User is logged in",
      data: user,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

//GET /api/users
UserRouter.get("/", async (req, res) => {
  try {
    console.log("came in");
    const id = req.user.id;
    const users = await User.find({ _id: id });
    return res.json({
      message: "Users fetched successfully",
      data: users,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

//GET /api/users/:id
UserRouter.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      message: "User fetched successfully",
      data: user,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid user ID" });
    }
    res.status(500).json({ error: "Server error" });
  }
});

//PUT /api/users/:id
UserRouter.put("/:id", async (req, res) => {
  try {
    const { role, phone, balance, address, reviews, successful } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { role, phone, balance, address, reviews, successful },
      { new: true, runValidators: true },
    );

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid user ID" });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/users/:id
UserRouter.delete("/:id", async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);

    if (!deletedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      message: "User deleted successfully",
      data: deletedUser,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid user ID" });
    }
    res.status(500).json({ error: "Server error" });
  }
});

UserRouter.post("/:userId/reviews", async (req, res) => {
  try {
    const reviewerId = req.user?.id || req.user?._id || req.id;
    const { userId } = req.params;
    const { rating, comment } = req.body;

    if (!reviewerId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: "Invalid target user ID" });
    }

    if (String(reviewerId) === String(userId)) {
      return res.status(400).json({ error: "You cannot review yourself" });
    }

    const numericRating = Number(rating);
    if (
      !Number.isFinite(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({ error: "Rating must be between 1 and 5" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $push: {
          reviews: {
            $each: [
              {
                reviewer: reviewerId,
                rating: numericRating,
                comment: typeof comment === "string" ? comment.trim() : "",
              },
            ],
            $position: 0,
          },
        },
      },
      { new: true, runValidators: true },
    )
      .select("-password")
      .populate("reviews.reviewer", "name email role");

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.status(201).json({
      message: "Review added successfully",
      reviews: updatedUser.reviews,
      data: updatedUser,
    });
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: err.message });
    }
    return res.status(500).json({ error: `Server error,${err.message}` });
  }
});

// GET /api/users/:userId/reviews — Fetch reviews for a user
UserRouter.get("/:userId/reviews", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    const user = await User.findById(userId)
      .select("name role reviews")
      .populate("reviews.reviewer", "name email role");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({ data: user.reviews });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

// GET /api/users//role/getRole
UserRouter.get("/role/getRole", async (req, res) => {
  try {
    const authUser = req.user;
    if (!authUser || !authUser.role) {
      return res.status(401).json({ error: "Unauthorized or role missing" });
    }

    res.status(200).json({
      message: "User retrieved successfully",
      data: authUser.role,
    });
  } catch (e) {
    res.status(500).json({ error: `Server error: ${e.message}` });
  }
});

export default UserRouter;
