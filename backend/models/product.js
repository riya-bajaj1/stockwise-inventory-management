const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
},
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    targetStock: {
        type: Number,
        default: 10,
        min: 0
    }
});

module.exports = mongoose.model("Product", productSchema);