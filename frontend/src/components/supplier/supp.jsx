// src/components/Supplier/SupplierDashboard.jsx
import { useState } from "react";
import "./supp.css";
import StationarySection from "./stationary";
import BookSection from "./books";

export default function SupplierDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [activeTab, setActiveTab] = useState("stationary");

  if (!user || user.role !== "Supplier") {
    window.location.href = "/login";
    return null;
  }

  return (
    <div className="supplier-dashboard" style={{ padding: "20px" }}>
      {/* Navbar */}
      <header
        style={{
          color:"black",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          // background: "#1e90ff",
          color: "white",
          padding: "10px 20px",
          borderRadius: "8px",
          marginBottom: "20px",
        }}
      >
        <h2 style={{ color:"black"}}> 📚 Supplier Dashboard</h2>
        <div>
          <button
            onClick={() => setActiveTab("books")}
            style={{
              background: activeTab === "books" ? "#1e90ff" : "#fff",
              color: activeTab === "books" ? "#fff" : "#1e90ff",
              border: "none",
              padding: "8px 16px",
              borderRadius: "6px",
              marginRight: "10px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Books
          </button>
          <button
            onClick={() => setActiveTab("stationary")}
            style={{
              background: activeTab === "stationary" ?"#1e90ff" : "#fff",
              color: activeTab === "stationary" ? "#fff" : "#1e90ff",
              border: "none",
              padding: "8px 16px",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Stationery
          </button>
        </div>
        <span>Welcome, {user?.name}</span>
      </header>

      {/* Dynamic Section */}
      {activeTab === "books" ? (
        <BookSection supplierId={user.id} />
      ) : (
        <StationarySection supplierId={user.id} />
      )}
    </div>
  );
}
