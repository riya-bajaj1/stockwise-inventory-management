import { useEffect, useState } from "react";
import axios from "axios";
import Login from "./components/Login";
import Register from "./components/Register";
import "./App.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
function App() {
  const [token, setToken] = useState(
  () => localStorage.getItem("stockwise_token")
);

const [authMode, setAuthMode] = useState("login");

const [currentUser, setCurrentUser] = useState(() => {
  const savedUser = localStorage.getItem("stockwise_user");
  return savedUser ? JSON.parse(savedUser) : null;
});
const handleAuthSuccess = (data) => {
  localStorage.setItem("stockwise_token", data.token);
  localStorage.setItem("stockwise_user", JSON.stringify(data.user));

  axios.defaults.headers.common.Authorization = `Bearer ${data.token}`;

  setCurrentUser(data.user);
  setToken(data.token);
};

const handleLogout = () => {
  localStorage.removeItem("stockwise_token");
  localStorage.removeItem("stockwise_user");

  delete axios.defaults.headers.common.Authorization;

  setCurrentUser(null);
  setToken(null);
  setProducts([]);
  setRestockItems([]);
  setAuthMode("login");
};
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
const [aiQuestion, setAiQuestion] = useState("");
const [aiAnswer, setAiAnswer] = useState("");
const [aiLoading, setAiLoading] = useState(false);
const [aiError, setAiError] = useState("");
const [restockItems, setRestockItems] = useState([]);
const [restockLoading, setRestockLoading] = useState(true);
const [restockError, setRestockError] = useState("");
  const [formData, setFormData] = useState({
  name: "",
  category: "",
  quantity: "",
  price: "",
  targetStock: 10
});

  
const fetchProducts = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/products`
      );
      setProducts(
  Array.isArray(response.data)
    ? response.data
    : response.data.products || []
);
      setError("");
    } catch (error) {
      setError("Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

const fetchRestockItems = async () => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_URL}/api/products/restock`
    );

    setRestockItems(response.data);
    setRestockError("");
  } catch (error) {
    setRestockError("Unable to load restock recommendations.");
  } finally {
    setRestockLoading(false);
  }
};
  useEffect(() => {
  if (!token) {
    setLoading(false);
    setRestockLoading(false);
    return;
  }

  axios.defaults.headers.common.Authorization = `Bearer ${token}`;

  fetchProducts();
  fetchRestockItems();
}, [token]);
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      category: "",
      quantity: "",
      price: ""
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const productData = {
  ...formData,
  quantity: Number(formData.quantity),
  price: Number(formData.price),
  targetStock: Number(formData.targetStock)
};
    try {
  if (editingId) {
    await axios.put(
      `${import.meta.env.VITE_API_URL}/api/products/${editingId}`,
      productData
    );
    alert("Product updated successfully!");
  } else {
    await axios.post(
      `${import.meta.env.VITE_API_URL}/api/products`,
      productData
    );
    alert("Product added successfully!");
  }

      resetForm();
      fetchProducts();
    } catch (error) {
      alert("Unable to save product.");
    }
  };

  const handleEdit = (product) => {
  setFormData({
    name: product.name,
    category: product.category,
    quantity: String(product.quantity),
    price: String(product.price),
    targetStock: String(product.targetStock ?? 10)
  });

  setEditingId(product._id);
  setShowForm(true);
};

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/api/products/${id}`
      );

      alert("Product deleted successfully!");
      fetchProducts();
    } catch (error) {
      alert("Unable to delete product.");
    }
  };
const handleAskAI = async (e) => {
  e.preventDefault();

  if (!aiQuestion.trim()) return;

  setAiLoading(true);
  setAiError("");
  setAiAnswer("");

  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/ai/ask`,
      { question: aiQuestion.trim() }
    );

    setAiAnswer(response.data.answer);
  } catch (error) {
    setAiError(
      error.response?.data?.message ||
      "Unable to get an AI response. Please try again."
    );
  } finally {
    setAiLoading(false);
  }
};
  // Dashboard calculations
  const totalProducts = products.length;

  const totalStock = products.reduce(
    (total, product) => total + product.quantity,
    0
  );

  const inventoryValue = products.reduce(
    (total, product) => total + product.quantity * product.price,
    0
  );

  // Get available categories
  const categories = [
    "All",
    ...new Set(products.map((product) => product.category))
  ];

  // Search and category filtering
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

if (!token) {
  return authMode === "login" ? (
    <Login onLogin={handleAuthSuccess} onSwitch={() => setAuthMode("register")} />
  ) : (
    <Register onRegister={handleAuthSuccess} onSwitch={() => setAuthMode("login")} />
  );
}

return (
  <div className="dashboard">
    <header>
  <h1>StockWise</h1>
  <p>Inventory Management Dashboard</p>
  <p>Welcome, {currentUser?.name}</p>
  <button onClick={handleLogout}>Logout</button>
</header>
    <section className="stats">
      <div className="stat-card">
        <h3>Total Products</h3>
        <h2>{totalProducts}</h2>
      </div>

      <div className="stat-card">
        <h3>Total Stock</h3>
        <h2>{totalStock}</h2>
      </div>

      <div className="stat-card">
        <h3>Inventory Value</h3>
        <h2>₹{inventoryValue.toLocaleString("en-IN")}</h2>
      </div>

      <div className="stat-card">
        <h3>Low Stock Items</h3>
        <h2>
          {products.filter((product) => product.quantity <= 5).length}
        </h2>
      </div>
    </section>

    <section className="products-section">
      <div className="section-header">
        <h2>Products</h2>

        <button
          className="add-button"
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setEditingId(null);
              setFormData({
                name: "",
                category: "",
                quantity: "",
                price: ""
              });
              setShowForm(true);
            }
          }}
        >
          {showForm ? "Close Form" : "+ Add Product"}
        </button>
      </div>

      <div className="filter-section">
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="product-form">
          <input
            type="text"
            name="name"
            placeholder="Product Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="category"
            placeholder="Category"
            value={formData.category}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="quantity"
            placeholder="Quantity"
            min="0"
            value={formData.quantity}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="price"
            placeholder="Price"
            min="0"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            required
          />
          <input
           type="number"
           name="targetStock"
           placeholder="Target Stock"
           min="0"
           value={formData.targetStock}
           onChange={handleChange}
           required
          />
          <button type="submit" className="save-button">
            {editingId ? "Update Product" : "Save Product"}
          </button>
        </form>
      )}

      {loading && <p>Loading products...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && (
        <>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Target Stock</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product._id}>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>
                    <span
                      className={
                        product.quantity <= 5
                          ? "low-stock"
                          : "stock-normal"
                      }
                    >
                      {product.quantity}
                      {product.quantity <= 5 && " ⚠ Low Stock"}
                    </span>
                  </td>
                  <td>
                    ₹{product.price.toLocaleString("en-IN")}
                  </td>
                  <td>
                     {product.targetStock ?? 10}
                  </td>
                  <td>
                    <button
                      className="edit-button"
                      onClick={() => handleEdit(product)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() => handleDelete(product._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredProducts.length === 0 && (
            <p>
              {products.length === 0
                ? "No products added yet."
                : "No matching products found."}
            </p>
          )}
        </>
      )}
    </section>
    {/* Inventory Insights */}
<section className="insights-section">
  <div className="section-header">
    <h2>Inventory Insights</h2>
    <p>A quick overview of your inventory performance.</p>
  </div>

  {products.length > 0 ? (
    <div className="insights-grid">
      <div className="insight-card">
        <h3>Total Stock</h3>
        <p>
          {products.reduce(
            (total, product) => total + Number(product.quantity),
            0
          ).toLocaleString("en-IN")} units
        </p>
      </div>

      <div className="insight-card">
        <h3>Inventory Value</h3>
        <p>
          ₹{products.reduce(
            (total, product) =>
              total + Number(product.quantity) * Number(product.price),
            0
          ).toLocaleString("en-IN")}
        </p>
      </div>

      <div className="insight-card">
        <h3>Low Stock Products</h3>
        <p>
          {products.filter(product => Number(product.quantity) <= 5).length}
        </p>
      </div>

      <div className="insight-card">
        <h3>Highest Inventory Value</h3>
        <p>
          {products.reduce((highest, product) =>
            Number(product.quantity) * Number(product.price) >
            Number(highest.quantity) * Number(highest.price)
              ? product
              : highest
          ).name}
        </p>
      </div>
    </div>
  ) : (
    <p>No inventory data available.</p>
  )}
</section>
    {/* Smart Restock Recommendations */}
<section className="restock-section">
  <div className="section-header">
    <h2>Smart Restock Recommendations</h2>
    <p>Know exactly how much stock each product needs.</p>
  </div>

  {restockLoading ? (
    <p>Loading restock recommendations...</p>
  ) : restockError ? (
    <p className="error-message">{restockError}</p>
  ) : (
    <div className="restock-grid">
      {restockItems.map((item) => (
        <div className="restock-card" key={item._id}>
          <h3>{item.name}</h3>

          <div className="restock-details">
            <p>
              Current stock: <strong>{item.currentStock}</strong>
            </p>
            <p>
              Target stock: <strong>{item.targetStock}</strong>
            </p>
          </div>

          <div className="restock-result">
            {item.reorderQuantity > 0 ? (
              <>
                <span>Suggested reorder</span>
                <strong>{item.reorderQuantity} units</strong>
              </>
            ) : (
              <strong>Stock level is sufficient</strong>
            )}
          </div>
        </div>
      ))}
    </div>
  )}
</section>

    {/* StockWise AI Assistant */}
    <section className="ai-section">
      <div className="section-header">
        <h2>StockWise AI Assistant</h2>
        <p>Ask questions about your inventory and get smart insights.</p>
      </div>

      <div className="ai-suggestions">
        <button
          type="button"
          onClick={() => setAiQuestion("Which products are running low?")}
        >
          Low-stock products
        </button>

        <button
          type="button"
          onClick={() => setAiQuestion("Summarize my current inventory.")}
        >
          Inventory summary
        </button>

        <button
          type="button"
          onClick={() => setAiQuestion("Which products have the highest inventory value?")}
        >
          Highest inventory value
        </button>

        <button
          type="button"
          onClick={() => setAiQuestion("Which products should I restock first?")}
        >
          Restock advice
        </button>
      </div>

      <form className="ai-form" onSubmit={handleAskAI}>
        <input
          type="text"
          value={aiQuestion}
          onChange={(e) => setAiQuestion(e.target.value)}
          placeholder="Ask StockWise AI about your inventory..."
        />

        <button type="submit" disabled={aiLoading || !aiQuestion.trim()}>
          {aiLoading ? "Thinking..." : "Ask AI"}
        </button>
      </form>

      {aiError && <p className="ai-error">{aiError}</p>}

      {aiLoading && (
        <p className="ai-loading">
          StockWise AI is analyzing your inventory...
        </p>
      )}

      {aiAnswer && (
        <div className="ai-answer">
          <h3>AI Response</h3>
          <div className="ai-markdown">
  <ReactMarkdown remarkPlugins={[remarkGfm]}>
    {aiAnswer}
  </ReactMarkdown>
</div>
        </div>
      )}
    </section>
  </div>
);

}

export default App;

