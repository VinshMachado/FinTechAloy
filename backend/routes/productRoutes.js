import express from "express";
import Product from "../models/Product.js";
const Productrouter = express.Router();

// INSERT a product: POST /api/products
Productrouter.post("/add", async (req, res) => {
  try {
    const { ProductName, description, sellerid, price } = req.body;

    const product = await Product.create({
      ProductName,
      description,
      sellerid,
      price,
    });

    res.status(201).json({
      message: "Product created successfully",
      data: product,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ error: `productId already exists ${err.message}` });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: `Server error: ${err.message}` });
  }
});

// UPDATE a product by productId: PUT /api/products/:productId
Productrouter.put("/:productId", async (req, res) => {
  try {
    const { ProductName, description } = req.body;

    const updatedProduct = await Product.findOneAndUpdate(
      { productId: req.params.productId },
      { ProductName, description },
      { new: true, runValidators: true },
    );

    if (!updatedProduct) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({
      message: "Product updated successfully",
      data: updatedProduct,
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: "Server error" });
  }
});

Productrouter.get("/getAll", async (req, res) => {
  try {
    const products = await Product.find();
    res.json({
      message: "Products retrieved successfully",
      data: products,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE a product by productId: DELETE /api/products/:productId
Productrouter.delete("/:productId", async (req, res) => {
  try {
    const deletedProduct = await Product.findOneAndDelete({
      productId: req.params.productId,
    });

    if (!deletedProduct) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({
      message: "Product deleted successfully",
      data: deletedProduct,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

export default Productrouter;
