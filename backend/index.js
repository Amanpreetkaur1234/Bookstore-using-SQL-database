require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');   
const db = require('./db');
const app = express();
const port = process.env.PORT || 4000;
app.use(cors());
app.use(express.json());

// ✅ Signup route
app.post('/api/signup', async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    // Check if user already exists
    const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Email already registered!' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );

    res.json({ success: true, message: 'User registered successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// login route
app.post('/api/login', async (req, res) => {
  const { email, password, role } = req.body;

  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      return res.status(400).json({ error: 'User not found!' });
    }
    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid password!' });
    }

    if (role && user.role !== role) {
      return res.status(400).json({ error: 'Role mismatch!' });
    }

    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get("/api/products", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM products");
  res.json(rows);
});

// Add product route
app.post("/api/products", async (req, res) => {
  const { name, description, price, stock, image_url, supplier_id } = req.body;

  try {
    const [result] = await db.query(
      "INSERT INTO products (name,description , price, stock, image_url, supplier_id) VALUES (?, ?, ?, ?, ?, ?)",
      [name, description, price, stock, image_url, supplier_id]
    );
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    console.error("Error adding product:", err);
    res.status(500).json({ success: false, error: "Database error" });
  }
});
// Delete product
app.delete("/api/products/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await db.query("DELETE FROM products WHERE id=?", [id]);
    res.json({ success: true });
  } catch (err) {
    console.error("Error deleting product:", err);
    res.status(500).json({ success: false });
  }
});
// UPDATE product
app.put("/api/products/:id", async (req, res) => {
  const { name, description, price, stock, image_url } = req.body;
  const { id } = req.params;

  try {
    await db.query(
      "UPDATE products SET name=?, description=?, price=?, stock=?, image_url=? WHERE id=?",
      [name, description, price, stock, image_url, id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error("Error updating product:", err);
    res.status(500).json({ success: false });
  }
});

// Add new book
app.post("/api/books", async (req, res) => {
  const { title, author, language, price, image_url, stock, supplier_id } = req.body;

  try {
    const [result] = await db.query(
      "INSERT INTO books (title, author, language, price, image_url, stock, supplier_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [title, author, language, price, image_url, stock, supplier_id]
    );

    res.json({ success: true, id: result.insertId });
  } catch (err) {
    console.error("Error adding book:", err);
    res.status(500).json({ success: false, error: "Database error" });
  }
});
app.get("/api/books", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM books");
    res.json(rows);
  } catch (err) {
    console.error(err);
  }
});

// Delete a book by ID
app.delete("/api/books/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await db.query("DELETE FROM books WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }

    res.json({ success: true, message: "Book deleted successfully" });
  } catch (err) {
    console.error("Error deleting book:", err);
    res.status(500).json({ success: false, error: "Database error" });
  }
});
// Update a book by ID
app.put("/api/books/:id", async (req, res) => {
  const { id } = req.params;
  const { title, author, language, price, image_url, stock } = req.body;

  try {
    const [result] = await db.query(
      `UPDATE books 
       SET title = ?, author = ?, language = ?, price = ?, image_url = ?, stock = ?
       WHERE id = ?`,
      [title, author, language, price, image_url, stock, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }

    res.json({ success: true, message: "Book updated successfully" });
  } catch (err) {
    console.error("Error updating book:", err);
    res.status(500).json({ success: false, error: "Database error" });
  }
});



// 🔹 ADMIN ROUTES
// ------------------------------------------------------------

// / 👥 Get All Users
// ✅ Correct route for mysql2/promise
app.get("/api/users", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, name, email, role FROM users");
    console.log("✅ Users fetched:", rows);
    res.json(rows);
  } catch (err) {
    console.error("❌ Error fetching users:", err);
    res.status(500).json({ error: "Database error", details: err });
  }
});
// 🗑️ Delete User
app.delete("/api/users/:id", async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM users WHERE id = ?", [
      req.params.id,
    ]);
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Error deleting user:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ✅ Update User (name, email, role)
app.put("/api/users/:id", async (req, res) => {
  try {
    const { name, email, role } = req.body;
    const [result] = await db.query(
      "UPDATE users SET name=?, email=?, role=? WHERE id=?",
      [name, email, role, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Error updating user:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ===== CART ROUTES =====

// Add to Cart
app.post("/api/cart", async (req, res) => {
  const { user_id, product_id, quantity } = req.body;

  try {
    // Check if item already exists in cart
    const [existing] = await db.query(
      "SELECT * FROM cart WHERE user_id = ? AND product_id = ?",
      [user_id, product_id]
    );

    if (existing.length > 0) {
      // Update quantity if already in cart
      await db.query(
        "UPDATE cart SET quantity = quantity + ? WHERE user_id = ? AND product_id = ?",
        [quantity, user_id, product_id]
      );
    } else {
      // Insert new item
      await db.query(
        "INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)",
        [user_id, product_id, quantity]
      );
    }

    res.json({ success: true, message: "Item added to cart" });
  } catch (err) {
    console.error("Error adding to cart:", err);
    res.status(500).json({ success: false, error: "Database error" });
  }
});

// Get Cart Items for a User
app.get("/api/cart/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const [rows] = await db.query(
      `SELECT c.id AS cart_id, c.quantity, p.id AS product_id, p.name, p.price, p.image_url
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?`,
      [userId]
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching cart:", err);
    res.status(500).json({ success: false, error: "Database error" });
  }
});

// Update Quantity
app.put("/api/cart/:cartId", async (req, res) => {
  const { cartId } = req.params;
  const { quantity } = req.body;

  try {
    await db.query("UPDATE cart SET quantity = ? WHERE id = ?", [quantity, cartId]);
    res.json({ success: true });
  } catch (err) {
    console.error("Error updating cart:", err);
    res.status(500).json({ success: false });
  }
});

// Remove Item from Cart
app.delete("/api/cart/:cartId", async (req, res) => {
  const { cartId } = req.params;

  try {
    await db.query("DELETE FROM cart WHERE id = ?", [cartId]);
    res.json({ success: true });
  } catch (err) {
    console.error("Error deleting cart item:", err);
    res.status(500).json({ success: false });
  }
});

// Clear Cart (After Checkout)
app.delete("/api/cart/clear/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    await db.query("DELETE FROM cart WHERE user_id = ?", [userId]);
    res.json({ success: true });
  } catch (err) {
    console.error("Error clearing cart:", err);
    res.status(500).json({ success: false });
  }
});






app.listen(port, () => console.log(`Server running on port ${port}`));
