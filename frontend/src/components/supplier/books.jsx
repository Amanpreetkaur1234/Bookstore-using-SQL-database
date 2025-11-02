// src/components/Supplier/BookSection.jsx
import { useState, useEffect } from "react";
import "./supp.css";

export default function BookSection() {
  const [books, setBooks] = useState([]);
  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    language: "",
    price: "",
    stock: "",
    image_url: "",
  });
  const [editBook, setEditBook] = useState(null);

  // ✅ Get supplier ID from logged-in user
  const user = JSON.parse(localStorage.getItem("user"));
  const supplierId = user?.id;

  const fetchBooks = () => {
    fetch("http://localhost:4000/api/books")
      .then((res) => res.json())
      .then((data) => {
        const supplierBooks = data.filter((b) => b.supplier_id === supplierId);
        setBooks(supplierBooks);
      })
      .catch(console.error);
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // --- Add book ---
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!supplierId) {
      alert("Supplier not logged in!");
      return;
    }

    const bookData = { ...newBook, supplier_id: supplierId };

    try {
      const res = await fetch("http://localhost:4000/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookData),
      });

      const data = await res.json();
      if (data.success) {
        alert("Book added successfully!");
        setNewBook({
          title: "",
          author: "",
          language: "",
          price: "",
          stock: "",
          image_url: "",
        });
        fetchBooks();
      } else {
        alert("Error adding book.");
      }
    } catch {
      alert("Server error.");
    }
  };

  // --- Update book ---
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(
        `http://localhost:4000/api/books/${editBook.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editBook),
        }
      );
      const data = await res.json();
      if (data.success) {
        alert("Book updated!");
        setEditBook(null);
        fetchBooks();
      } else alert("Update failed.");
    } catch {
      alert("Server error.");
    }
  };

  // --- Delete book ---
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this book?")) return;
    try {
      const res = await fetch(`http://localhost:4000/api/books/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        alert("Book deleted!");
        fetchBooks();
      } else alert("Failed to delete.");
    } catch {
      alert("Server error.");
    }
  };

  return (
    <div className="book-section">
      <h2 className="section-heading">📚 Add New Book</h2>
      <form className="book-form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="Title"
          value={newBook.title}
          onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
          required
        /> 
        <input
          type="text"
          placeholder="Author"
          value={newBook.author}
          onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Language"
          value={newBook.language}
          onChange={(e) => setNewBook({ ...newBook, language: e.target.value })}
        />
        <input
          type="number"
          placeholder="Price (₹)"
          value={newBook.price}
          onChange={(e) => setNewBook({ ...newBook, price: e.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Stock"
          value={newBook.stock}
          onChange={(e) => setNewBook({ ...newBook, stock: e.target.value })}
        />
        <input
          type="text"
          placeholder="Image URL"
          value={newBook.image_url}
          onChange={(e) =>
            setNewBook({ ...newBook, image_url: e.target.value })
          }
        />
        <button type="submit">Add Book</button>
      </form>

      {editBook && (
        <div className="edit-book-container">
          <h3 className="edit-heading">✏️ Update Book</h3>
          <form className="edit-form" onSubmit={handleUpdate}>
            <input
              type="text"
              value={editBook.title}
              onChange={(e) =>
                setEditBook({ ...editBook, title: e.target.value })
              }
            />
            <input
              type="text"
              value={editBook.author}
              onChange={(e) =>
                setEditBook({ ...editBook, author: e.target.value })
              }
            />
            <input
              type="number"
              value={editBook.price}
              onChange={(e) =>
                setEditBook({ ...editBook, price: e.target.value })
              }
            />
            <button type="submit">Update</button>
            <button type="button" onClick={() => setEditBook(null)}>
              Cancel
            </button>
          </form>
        </div>
      )}

      <h2 className="section-heading">📖 Your Books</h2>
      <table className="book-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Image</th>
            <th>Title</th>
            <th>Author</th>
            <th>Language</th>
            <th>Price (₹)</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {books.map((b) => (
            <tr key={b.id}>
              <td>{b.id}</td>
              <td>
                {b.image_url ? (
                  <img src={b.image_url} alt={b.title} className="book-img" style={{height:"150px"}} />
                ) : (
                  "No Image"
                )}
              </td>
              <td>{b.title}</td>
              <td>{b.author}</td>
              <td>{b.language}</td>
              <td>₹{b.price}</td>
              <td>{b.stock}</td>
              <td>
                <button className="edit-btn" onClick={() => setEditBook(b)}>
                  Edit
                </button>
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(b.id)}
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
