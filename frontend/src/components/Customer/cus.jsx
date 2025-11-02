import { useState, useEffect } from "react";
import { FaShoppingCart } from "react-icons/fa";
import "./cus.css";

export default function CustomerDashboard() {
  const [activeTab, setActiveTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [books, setBooks] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user || user.role !== "Customer") {
      window.location.href = "/login";
      return;
    }
    fetchProducts();
    fetchBooks();
    fetchCart();
  }, []);

  // ✅ Fetch Stationery Products
  const fetchProducts = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/products");
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };

  // ✅ Fetch Books
  const fetchBooks = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/books");
      const data = await res.json();
      setBooks(data);
    } catch (err) {
      console.error("Error fetching books:", err);
    }
  };

  // ✅ Fetch Cart
  const fetchCart = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/cart/${user.id}`);
      const data = await res.json();
      setCart(data);
    } catch (err) {
      console.error("Error fetching cart:", err);
    }
  };

  // ✅ Add to Cart (works for books + products)
  const addToCart = async (item) => {
    try {
      const body = {
        user_id: user.id,
        product_id: item.id,
        quantity: 1,
      };

      const res = await fetch("http://localhost:4000/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (data.success) {
        fetchCart();
        alert("✅ Item added to cart!");
      } else {
        alert("❌ Failed to add item");
      }
    } catch (err) {
      console.error("Error adding to cart:", err);
    }
  };

  // ✅ Remove item
  const removeFromCart = async (cartId) => {
    try {
      const res = await fetch(`http://localhost:4000/api/cart/${cartId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) fetchCart();
    } catch (err) {
      console.error("Error deleting item:", err);
    }
  };

  // ✅ Update Quantity
  const updateQuantity = async (cartId, quantity) => {
    if (quantity < 1) return; // prevent negative or zero qty
    try {
      const res = await fetch(`http://localhost:4000/api/cart/${cartId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
      });
      const data = await res.json();
      if (data.success) fetchCart();
    } catch (err) {
      console.error("Error updating quantity:", err);
    }
  };

  // ✅ Place Order (clears cart)
  const placeOrder = async () => {
    if (cart.length === 0) return alert("🛒 Cart is empty!");

    try {
      const res = await fetch(`http://localhost:4000/api/cart/clear/${user.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setCart([]);
        alert("✅ Order placed successfully!");
      }
    } catch (err) {
      console.error("Error placing order:", err);
    }
  };

  return (
    <div className="customer-dashboard">
      {/* 🔹 Navbar */}
      <nav className="navbar">
        <div className="logo" onClick={() => setActiveTab("products")}>
          {/* 📚 BookStore & Stationery */}
        </div>

        <input
          type="text"
          placeholder={`Search ${activeTab === "books" ? "books" : "products"}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-bar"
        />

        <div className="cart-icon" onClick={() => setActiveTab("cart")}>
          <FaShoppingCart size={22} />
          {cart.length > 0 && <span className="cart-count">{cart.length}</span>}
        </div>
      </nav>

      {/* 🖊️ Stationery Section */}
      {activeTab === "products" && (
        <div className="products-section">
          <h1 style={{color:"black"}}>welcome Customer </h1>
          <h2>Stationery Products</h2>
          <button onClick={() => setActiveTab("books")} className="switch-btn">
            View Books
          </button>

          <div className="product-grid">
            {products
              .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
              .map((p) => (
                <div className="product-card" key={p.id}>
                  <img src={p.image_url} alt={p.name} />
                  <h3>{p.name}</h3>
                  <p style={{color:"black"}}>₹{p.price}</p>
                   <p style={{color:"GrayText"}}>{p.description}</p>
                  <button onClick={() => addToCart(p)}>Add to Cart</button>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* 📘 Books Section */}
      {activeTab === "books" && (
        <div className="products-section">
          <h2>Books Collection</h2>
          <button onClick={() => setActiveTab("products")} className="switch-btn">
            View Stationery
          </button>

          <div className="product-grid">
            {books
              .filter(
                (b) =>
                  b.title.toLowerCase().includes(search.toLowerCase()) ||
                  b.author.toLowerCase().includes(search.toLowerCase())
              )
              .map((b) => (
                <div className="product-card" key={b.id}>
                  <img src={b.image_url} alt={b.title} />
                  <h3>{b.title}</h3>
                  <p>by {b.author}</p>
                  <p>₹{b.price}</p>
                  <button onClick={() => addToCart(b)}>Add to Cart</button>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* 🛒 Cart Section */}
      {activeTab === "cart" && (
        <div className="cart-section">
          <h2>Your Cart</h2>
          <button className="back-btn" onClick={() => setActiveTab("products")}>
            ⬅ Back
          </button>

          {cart.length === 0 ? (
            <p>No items in your cart</p>
          ) : (
            <>
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Subtotal</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => (
                    <tr key={item.cart_id}>
                      <td>{item.name}</td>
                      <td>
                        <button onClick={() => updateQuantity(item.cart_id, item.quantity - 1)}>
                          ➖
                        </button>
                        <span style={{ margin: "0 8px" }}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.cart_id, item.quantity + 1)}>
                          ➕
                        </button>
                      </td>
                      <td>₹{item.price}</td>
                      <td>₹{item.price * item.quantity}</td>
                      <td>
                        <button
                          onClick={() => removeFromCart(item.cart_id)}
                          style={{ backgroundColor: "#f44336", color: "white" }}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <h3>
                Total: ₹{cart.reduce((sum, i) => sum + i.price * i.quantity, 0)}
              </h3>

              <button className="place-order-btn" onClick={placeOrder}>
                🛍️ Place Order
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
