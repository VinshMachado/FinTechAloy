import express from "express";
import User from "../models/User.js";
import { generateToken } from "../utils/auth.js";
import { isLoggedIn } from "../utils/auth.js";
const AuthRouter = express.Router();
const key = process.env.JWT_SECRET;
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

    const cookie = generateToken({ id: user._id, name: user.name });
    res.cookie("token", cookie, {
      httpOnly: true,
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
    res.status(500).json({ error: `Server error${err.message}` });
  }
});
AuthRouter.post("/login", async (req, res) => {
  try {
    const { name, password } = req.body;

    const user = await User.findOne({ name: name }).select("+password");

    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const userData = user.toObject();
    delete userData.password;

    const cookie = generateToken({
      id: user._id,
      email: user.email,
      role: user.role,
    });
    res.cookie("token", cookie, {
      httpOnly: true,
      secure: false,
    });

    res.json({
      message: "Login successful",
      data: userData,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});
AuthRouter.get("/isSignIn", isLoggedIn);
export default AuthRouter;
