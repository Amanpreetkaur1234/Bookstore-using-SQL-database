import { useState, useEffect } from "react";
import "./admin.css";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [books, setBooks] = useState([]);
  const [editUser, setEditUser] = useState(null);
  const [editProduct, setEditProduct] = useState(null);
  const [editBook, setEditBook] = useState(null);

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user || user.role !== "Admin") {
      window.location.href = "/login";
    } else {
      fetchUsers();
      fetchProducts();
      fetchBooks();
    }
  }, []);

  // --- Fetch All ---
  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/users");
      const data = await res.json();
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/products");
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchBooks = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/books");
      const data = await res.json();
      setBooks(data);
    } catch (error) {
      console.error("Error fetching books:", error);
    }
  };

  // --- Delete ---
  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    const res = await fetch(`http://localhost:4000/api/users/${id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (data.success) setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    const res = await fetch(`http://localhost:4000/api/products/${id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (data.success) setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const deleteBook = async (id) => {
    if (!window.confirm("Delete this book?")) return;
    const res = await fetch(`http://localhost:4000/api/books/${id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (data.success) setBooks((prev) => prev.filter((b) => b.id !== id));
  };

  // --- Update (Save) ---
  const saveUser = async () => {
    const res = await fetch(`http://localhost:4000/api/users/${editUser.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editUser),
    });
    const data = await res.json();
    if (data.success) {
      setUsers((prev) =>
        prev.map((u) => (u.id === editUser.id ? editUser : u))
      );
      setEditUser(null);
      alert("User updated successfully!");
    }
  };

  const saveProduct = async () => {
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
      setProducts((prev) =>
        prev.map((p) => (p.id === editProduct.id ? editProduct : p))
      );
      setEditProduct(null);
      alert("Product updated successfully!");
    }
  };

  const saveBook = async () => {
    const res = await fetch(`http://localhost:4000/api/books/${editBook.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editBook),
    });
    const data = await res.json();
    if (data.success) {
      setBooks((prev) => prev.map((b) => (b.id === editBook.id ? editBook : b)));
      setEditBook(null);
      alert("Book updated successfully!");
    }
  };

  return (
    <div className="admin-dashboard">
      <h2>Welcome, Admin {user?.name}</h2>

      <div className="summary">
        <div>Total Users: {users.length - 1}</div>
        <div>Total Products: {products.length}</div>
        <div>Total Books: {books.length}</div>
      </div>

      {/* 🧑‍💼 User Management */}
      <h3>User Management</h3>
      <table>
        <thead>
          <tr>
            <th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {users.filter((u) => u.id !== user.id).map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>
                <button onClick={() => setEditUser(u)}>Edit</button>
                <button
                  onClick={() => deleteUser(u.id)}
                  style={{ backgroundColor: "red", color: "white" }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editUser && (
        <div className="modal">
          <h3>Edit User</h3>
          <input
            value={editUser.name}
            onChange={(e) => setEditUser({ ...editUser, name: e.target.value })}
            placeholder="Name"
          />
          <input
            value={editUser.email}
            onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
            placeholder="Email"
          />
          <select
            value={editUser.role}
            onChange={(e) => setEditUser({ ...editUser, role: e.target.value })}
          >
            <option>Customer</option>
            <option>Supplier</option>
            <option>Admin</option>
          </select>
          <button onClick={saveUser}>Save</button>
          <button onClick={() => setEditUser(null)}>Cancel</button>
        </div>
      )}

      {/* 📦 Product Management */}
      <h3>Product Management</h3>
      <table>
        <thead>
          <tr>
            <th>ID</th><th>Name</th><th>Image</th><th>description</th><th>Price</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td>
                {p.image_url ? (
                  <img src={p.image_url} alt={p.name} className="table-img" />
                ) : (
                  "No Image"
                )}
              </td>
              <td>{p.description}</td>
              <td>₹{p.price}</td>
              <td>
                <button onClick={() => setEditProduct(p)}>Edit</button>
                <button
                  onClick={() => deleteProduct(p.id)}
                  style={{ backgroundColor: "red", color: "white" }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editProduct && (
        <div className="modal">
          <h3>Edit Product</h3>
          <input
            value={editProduct.name}
            onChange={(e) =>
              setEditProduct({ ...editProduct, name: e.target.value })
            }
            placeholder="Name"
          />
          <input
            value={editProduct.description}
            onChange={(e) =>
              setEditProduct({ ...editProduct, description: e.target.value })
            }
            placeholder="description"
          />
          <input
            type="number"
            value={editProduct.price}
            onChange={(e) =>
              setEditProduct({ ...editProduct, price: e.target.value })
            }
            placeholder="Price"
          />
          <input
            value={editProduct.image_url}
            onChange={(e) =>
              setEditProduct({ ...editProduct, image_url: e.target.value })
            }
            placeholder="Image URL"
          />
          <button onClick={saveProduct}>Save</button>
          <button onClick={() => setEditProduct(null)}>Cancel</button>
        </div>
      )}

      {/* 📚 Book Management */}
      <h3>Book Management</h3>
      <table>
        <thead>
          <tr>
            <th>ID</th><th>Title</th><th>Image of cover page</th><th>Author</th><th>Language</th><th>Price</th><th>Stock</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {books.map((b) => (
            <tr key={b.id}>
              <td>{b.id}</td>
              <td>{b.title}</td>
              <td>
                {b.image_url ? (
                  <img src={b.image_url} alt={b.name} className="table-img" style={{height:"150px"}} />
                ) : (
                  "No Image"
                )}
              </td>
              <td>{b.author}</td>
              <td>{b.language}</td>
              <td>₹{b.price}</td>
              <td>{b.stock}</td>
              <td>
                <button onClick={() => setEditBook(b)}>Edit</button>
                <button
                  onClick={() => deleteBook(b.id)}
                  style={{ backgroundColor: "red", color: "white" }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editBook && (
        <div className="modal">
          <h3>Edit Book</h3>
          <input
            value={editBook.title}
            onChange={(e) => setEditBook({ ...editBook, title: e.target.value })}
            placeholder="Title"
          />
          <input
            value={editBook.author}
            onChange={(e) =>
              setEditBook({ ...editBook, author: e.target.value })
            }
            placeholder="Author"
          />
          <input
            value={editBook.language}
            onChange={(e) =>
              setEditBook({ ...editBook, language: e.target.value })
            }
            placeholder="Language"
          />
          <input
            type="number"
            value={editBook.price}
            onChange={(e) =>
              setEditBook({ ...editBook, price: e.target.value })
            }
            placeholder="Price"
          />
          <input
            type="number"
            value={editBook.stock}
            onChange={(e) =>
              setEditBook({ ...editBook, stock: e.target.value })
            }
            placeholder="Stock"
          />
          <input
            value={editBook.image_url}
            onChange={(e) =>
              setEditBook({ ...editBook, image_url: e.target.value })
            }
            placeholder="Image URL"
          />
          <button onClick={saveBook}>Save</button>
          <button onClick={() => setEditBook(null)}>Cancel</button>
        </div>
      )}
    </div>
  );
}
