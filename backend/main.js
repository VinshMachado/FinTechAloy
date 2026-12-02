import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import Productrouter from "./routes/productRoutes.js";
import ChainRouter from "./routes/chainRoutes.js";
import TransactionRouter from "./routes/transacRoutes.js";
import UserRouter from "./models/User.js";
import mongoose from "mongoose";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import userRoutes from "./routes/userRoutes.js";
import { middleware } from "./utils/auth.js";
import cookieParser from "cookie-parser";
import AuthRouter from "./routes/Auth.js";

//configs
dotenv.config({
  path: resolve(dirname(fileURLToPath(import.meta.url)), ".env"),
});
const app = express();
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json());
app.use("/api/auth", AuthRouter);
app.use("/api/products", middleware, Productrouter);
app.use("/api/Users", middleware, UserRouter);
app.use("/api/chains", middleware, ChainRouter);
app.use("/api/transactions", middleware, TransactionRouter);

const PORT = process.env.PORT || 5000;

const mongoUri = process.env.MONGO_URI;
await mongoose.connect(mongoUri);
console.log("MongoDB connected");

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
