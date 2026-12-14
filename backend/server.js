
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("./models/product");
const authRoutes = require("./routes/authRoutes");
const auth = require("./middleware/auth");
const { generateInventoryAnswer } = require("./aiService");
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
console.log("AUTH ROUTER MOUNTED");
console.log("AUTH ROUTES:", authRoutes.stack.map(r => r.route?.path));
// GET: Retrieve products belonging to the logged-in user
app.get("/api/products", auth, async (req, res) => {
    try {
        const products = await Product.find({
            userId: req.user.id
        });

        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
// POST: Add a new product
app.post("/api/products", auth, async (req, res) => {
    try {
        const newProduct = new Product({
    ...req.body,
    userId: req.user.id,
    targetStock: req.body.targetStock ?? 10
});

        const savedProduct = await newProduct.save();

        res.status(201).json({
            message: "Product added successfully",
            product: savedProduct
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});
// PUT: Update an existing product
app.put("/api/products/:id", auth, async (req, res) => {
    try {
        const { name, category, quantity, price, targetStock } = req.body;

        const updatedProduct = await Product.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            {
                name,
                category,
                quantity,
                price,
                targetStock
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product updated successfully",
            product: updatedProduct
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE: Remove a product
app.delete("/api/products/:id", auth,async (req, res) => {
    try {
        const deletedProduct = await Product.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });
        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});
// GET: Smart Restock Recommendations
app.get("/api/products/restock", auth,async (req, res) => {
    try {
       const products = await Product.find({ userId: req.user.id });


        const recommendations = products.map(product => ({
            _id: product._id,
            name: product.name,
            currentStock: product.quantity,
            targetStock: product.targetStock ?? 10,
            reorderQuantity: Math.max(
                0,
                (product.targetStock ?? 10) - product.quantity
            )
        }));

        res.json(recommendations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
// POST: Ask StockWise AI
app.post("/api/ai/ask", auth, async (req, res) => {
    try {
        const { question } = req.body;

        if (!question || typeof question !== "string" || !question.trim()) {
            return res.status(400).json({
                message: "Please enter a valid question."
            });
        }

        const products = await Product.find({ userId: req.user.id });

        const answer = await generateInventoryAnswer(
            question.trim(),
            products
        );

        res.json({ answer });

    } catch (error) {
        console.error("AI Assistant Error:", error.message);

        res.status(500).json({
            message: "Unable to generate an AI response. Please try again."
        });
    }
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
    });
