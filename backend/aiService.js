
const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const generateInventoryAnswer = async (question, products) => {
    const inventoryData = products.map(product => ({
        name: product.name,
        quantity: product.quantity,
        price: product.price,
        category: product.category
    }));
    const totalStock = products.reduce(
    (total, product) => total + product.quantity,
    0
);

const totalInventoryValue = products.reduce(
    (total, product) => total + product.quantity * product.price,
    0
);

const lowStockProducts = inventoryData.filter(
    product => product.quantity <= 5
);

const highestValueProduct = inventoryData.length
    ? inventoryData.reduce((highest, product) =>
        product.quantity * product.price >
        highest.quantity * highest.price
            ? product
            : highest
    )
    : null;


    const response = await groq.chat.completions.create({
        model: "openai/gpt-oss-20b",
        messages: [
            {
                role: "system",
               content: `You are StockWise AI, an inventory management assistant.

Answer questions using only the inventory data and verified calculations provided.

IMPORTANT RULES:
- Never invent product names, quantities, prices, or categories.
- Never recalculate or change the verified totals.
- Identify products with quantity of 5 or fewer as low-stock.
- Give practical and clear inventory recommendations.
- Do not claim to know sales trends or customer demand because sales history is not available.
- If the data does not contain enough information, say so.

VERIFIED INVENTORY CALCULATIONS:
Total stock quantity: ${totalStock} units
Total inventory value: ₹${totalInventoryValue}
Low-stock products: ${JSON.stringify(lowStockProducts)}
Highest inventory value product: ${JSON.stringify(highestValueProduct)}

INVENTORY DATA:
${JSON.stringify(inventoryData)}`
            },
            {
                role: "user",
                content: question
            }
        ],
        max_completion_tokens: 1000
    });

    return response.choices[0].message.content;
};

module.exports = { generateInventoryAnswer };
