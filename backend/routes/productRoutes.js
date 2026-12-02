const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// INSERT a product: POST /api/products
router.post('/', async (req, res) => {
  try {
    const { productId, ProductName, description } = req.body;

    const product = await Product.create({
      productId,
      ProductName,
      description,
    });

    res.status(201).json({
      message: 'Product created successfully',
      data: product,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'productId already exists' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// UPDATE a product by productId: PUT /api/products/:productId
router.put('/:productId', async (req, res) => {
  try {
    const { ProductName, description } = req.body;

    const updatedProduct = await Product.findOneAndUpdate(
      { productId: req.params.productId },
      { ProductName, description },
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({
      message: 'Product updated successfully',
      data: updatedProduct,
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE a product by productId: DELETE /api/products/:productId
router.delete('/:productId', async (req, res) => {
  try {
    const deletedProduct = await Product.findOneAndDelete({
      productId: req.params.productId,
    });

    if (!deletedProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({
      message: 'Product deleted successfully',
      data: deletedProduct,
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;