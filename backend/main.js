import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import Productrouter from "./routes/productRoutes.js";
import mongoose from "mongoose";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config({
  path: resolve(dirname(fileURLToPath(import.meta.url)), ".env"),
});

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());
app.use("/api/products", Productrouter);

const PORT = process.env.PORT || 5000;

const mongoUri = process.env.MONGO_URI;
await mongoose.connect(mongoUri);
console.log("MongoDB connected");

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
