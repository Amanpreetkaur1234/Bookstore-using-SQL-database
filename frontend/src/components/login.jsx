import { useState } from "react";
import "./Signup.css"; // using same CSS for simplicity

export default function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "Customer",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:4000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (data.success) {
        alert(`Welcome ${data.user.name}!`);
        localStorage.setItem("user", JSON.stringify(data.user)); // store logged-in user

        // redirect based on role
        if (data.user.role === "Supplier") {
          window.location.href = "/supplier";
        } else if (data.user.role === "Admin") {
          window.location.href = "/admin";
        } else {
          window.location.href = "/customer"; // for normal customers
        }
      } else {
        alert(data.error || "Login failed. Please check credentials.");
      }
    } catch (err) {
      alert("Error connecting to server.");
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Welcome Back 👋</h2>
        <p>Login to your Bookstore & Stationery account</p>

        <form onSubmit={handleSubmit}>
          <label>Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <label>Role</label>
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="Customer">Customer</option>
            <option value="Supplier">Supplier</option>
            <option value="Admin">Admin</option>
          </select>

          <button type="submit">Login</button>
        </form>

        <p className="signup-text">
          Don’t have an account? <a href="/signup">Sign Up</a>
        </p>
      </div>
    </div>
  );
}
