import { useState, useEffect } from "react";
import "./supp.css";

export default function SupplierDashboard() {
  const [products, setProducts] = useState([]);
  const [editProduct, setEditProduct] = useState(null);
  const user = JSON.parse(localStorage.getItem("user"));

  const fetchProducts = () => {
    fetch("http://localhost:4000/api/products")
      .then((res) => res.json())
      .then((data) => {
        // Filter products to only show those belonging to this supplier
        const supplierProducts = data.filter(
          (p) => p.supplier_id === user.id
        );
        setProducts(supplierProducts);
      })
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    if (!user || user.role !== "Supplier") {
      window.location.href = "/login";
    } else {
      fetchProducts();
    }
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch(`http://localhost:4000/api/products/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        alert("Product deleted successfully!");
        fetchProducts();
      } else {
        alert("Error deleting product.");
      }
    } catch {
      alert("Server error.");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(
        `http://localhost:4000/api/products/${editProduct.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editProduct),
        }
      );
      const data = await res.json();
      if (data.success) {
        alert("Product updated successfully!");
        setEditProduct(null);
        fetchProducts();
      } else {
        alert("Error updating product.");
      }
    } catch {
      alert("Server error.");
    }
  };

  return (
    <div className="supplier-dashboard" style={{ padding: "20px" }}>
      <h2 style={{ color: "black" }}>Welcome, {user?.name}</h2>
      <h3>Your Product List</h3>

      {/* Embedded Add Product Form */}
      <AddProductForm onProductAdded={fetchProducts} supplierId={user.id} />

      {editProduct && (
        <div className="edit-form" style={{ marginTop: "20px" }}>
          <h3 style={{color:"black"}}>Update Product</h3>
          <form onSubmit={handleUpdate}>
            <input
              type="text"
              value={editProduct.name}
              onChange={(e) =>
                setEditProduct({ ...editProduct, name: e.target.value })
              }
              placeholder="Product Name"
              required
            />
            <textarea
              value={editProduct.description || ""}
              onChange={(e) =>
                setEditProduct({ ...editProduct, description: e.target.value })
              }
              placeholder="Description"
              rows="3"
              required
            />
            <input
              type="number"
              value={editProduct.price}
              onChange={(e) =>
                setEditProduct({ ...editProduct, price: e.target.value })
              }
              placeholder="Price"
              required
            />
            <input
              type="number"
              value={editProduct.stock}
              onChange={(e) =>
                setEditProduct({ ...editProduct, stock: e.target.value })
              }
              placeholder="Stock"
              required
            />
            <input
              type="text"
              value={editProduct.image_url || ""}
              onChange={(e) =>
                setEditProduct({ ...editProduct, image_url: e.target.value })
              }
              placeholder="Image URL"
            />
            <button type="submit">Update</button>
            <button type="button" onClick={() => setEditProduct(null)}>
              Cancel
            </button>
          </form>
        </div>
      )}

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: "30px",
          background: "#fff",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        }}
      >
        <thead style={{ backgroundColor: "#1e90ff", color: "white" }}>
          <tr>
            <th>ID</th>
            <th>Image</th>
            <th>Name</th>
            <th>Description</th>
            <th>Price (₹)</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} style={{ textAlign: "center" }}>
              <td>{p.id}</td>
              <td>
                {p.image_url ? (
                  <img
                    src={p.image_url}
                    alt={p.name}
                    style={{
                      width: "120px",
                      height: "100px",
                      objectFit: "cover",
                      borderRadius: "8px",
                      border: "1px solid #ddd",
                    }}
                  />
                ) : (
                  "No Image"
                )}
              </td>
              <td>{p.name}</td>
              <td>{p.description}</td>
              <td>₹{p.price}</td>
              <td>{p.stock}</td>
              <td>
                <button
                  onClick={() => setEditProduct(p)}
                  style={{
                    backgroundColor: "#4caf50",
                    color: "white",
                    border: "none",
                    padding: "5px 10px",
                    marginRight: "5px",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  style={{
                    backgroundColor: "#f44336",
                    color: "white",
                    border: "none",
                    padding: "5px 10px",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------------- Add Product Form Component ---------------------- */
function AddProductForm({ onProductAdded, supplierId }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    image_url: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formWithSupplier = { ...form, supplier_id: supplierId };

    try {
      const res = await fetch("http://localhost:4000/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formWithSupplier),
      });
      const data = await res.json();
      if (data.success) {
        alert("Product added successfully!");
        setForm({
          name: "",
          description: "",
          price: "",
          stock: "",
          image_url: "",
        });
        onProductAdded();
      } else {
        alert("Error adding product.");
      }
    } catch (err) {
      alert("Server error.");
    }
  };

  return (
    <form className="add-product-form" onSubmit={handleSubmit}>
      <h3 style={{ color: "#f4a261" }}>Add New Product</h3>
      <input
        type="text"
        name="name"
        placeholder="Product name"
        value={form.name}
        onChange={handleChange}
        required
      />
      <textarea
        name="description"
        placeholder="Enter product description"
        value={form.description}
        onChange={handleChange}
        rows="3"
        required
      />
      <input
        type="text"
        name="image_url"
        placeholder="Enter image URL"
        value={form.image_url}
        onChange={handleChange}
      />
      <input
        type="text"
        name="price"
        placeholder="Price (₹)"
        value={form.price}
        onChange={handleChange}
        required
      />
      <input
        type="number"
        name="stock"
        placeholder="Stock"
        value={form.stock}
        onChange={handleChange}
        required
      />
      <button type="submit">Add Product</button>
    </form>
  );
}
