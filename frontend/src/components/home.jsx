import "./Home.css";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="home">
      <div className="overlay">
        <div className="home-content">
          <h1>Welcome to <span>Bookstore & Stationery</span></h1>
          <p>
            Discover your next great read and explore quality stationery for every occasion.
          </p>
          <Link to="/login" className="shop-btn">Shop Now</Link>
        </div>
      </div>
    </div>
  );
}
