import express from "express";
import User from "../models/User.js";
import { generateToken } from "../utils/auth.js";

const AuthRouter = express.Router();

//POST /api/users/signin
AuthRouter.post("/signin", async (req, res) => {
  try {
    const {
      name,
      password,
      role,
      phone,
      balance,
      address,
      reviews,
      successful,
    } = req.body;

    const user = await User.create({
      name,
      password,
      role,
      phone,
      balance,
      address,
      reviews,
      successful,
    });

    const cookie = generateToken({ id: user._id, email: user.email });
    res.cookie("token", cookie, {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      secure: process.env.NODE_ENV === "production",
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
AuthRouter.post("/login", async (req, res) => {
  try {
    const { name, password } = req.body;

    const user = await User.findOne({ name });

    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const cookie = generateToken({ id: user._id, email: user.email });
    res.cookie("token", cookie, {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      secure: process.env.NODE_ENV === "production",
    });

    res.json({
      message: "Login successful",
      data: user,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

export default AuthRouter;
