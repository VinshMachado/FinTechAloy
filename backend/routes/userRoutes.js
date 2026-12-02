import express from "express";
import User from "../models/User.js";

const UserRouter = express.Router();

//POST /api/users/add
UserRouter.post("/add", async (req, res) => {
  try {
    const { role, phone, balance, address, reviews, successful } = req.body;

    const user = await User.create({
      role,
      phone,
      balance,
      address,
      reviews,
      successful,
    });

    res.status(201).json({
      message: "User created successfully",
      data: user,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Duplicate user field" });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: "Server error" });
  }
});

//GET /api/users
UserRouter.get("/", async (req, res) => {
  try {
    const users = await User.find();
    res.json({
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

export default UserRouter;
