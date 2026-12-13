
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    quantity: "",
    price: ""
  });

  const fetchProducts = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/products"
      );
      setProducts(response.data);
      setError("");
    } catch (error) {
      setError("Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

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
      price: Number(formData.price)
    };

    try {
      if (editingId) {
        await axios.put(
          `http://localhost:5000/api/products/${editingId}`,
          productData
        );
        alert("Product updated successfully!");
      } else {
        await axios.post(
          "http://localhost:5000/api/products",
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
      price: String(product.price)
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
        `http://localhost:5000/api/products/${id}`
      );

      alert("Product deleted successfully!");
      fetchProducts();
    } catch (error) {
      alert("Unable to delete product.");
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

  return (
    <div className="dashboard">
      <header>
        <h1>StockWise</h1>
        <p>Inventory Management Dashboard</p>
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
    </div>
  );
}

export default App;
