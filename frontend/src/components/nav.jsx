import { useState } from "react";
import { Link } from "react-router-dom";
import "./nav.css"; // import the CSS file

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <h1 className="navbar-logo">
          📚 Bookstore<span>&</span>Stationery
        </h1>

        {/* Desktop Menu */}
        <ul className={`nav-links ${isOpen ? "open" : ""}`}>
          <li><Link to="/" onClick={() => setIsOpen(false)}>Home</Link></li>
          {/* <li><Link to="/contact" onClick={() => setIsOpen(false)}>Contact</Link></li> */}
          <li><Link to="/login" onClick={() => setIsOpen(false)}>Login</Link></li>
          <li>
            <Link to="/signup" className="signup-btn" onClick={() => setIsOpen(false)}>
              Sign Up
            </Link>
          </li>
        </ul>

        {/* Hamburger Icon */}
        <div className="hamburger" onClick={() => setIsOpen(!isOpen)}>
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </div>
      </div>
    </nav>
  );
}
