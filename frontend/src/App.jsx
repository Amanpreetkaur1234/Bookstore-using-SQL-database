import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/nav";
import Home from "./components/home";
import Login from "./components/login";
import Signup from "./components/Signup";
import SupplierDashboard from "./components/supplier/supp";
import CustomerDashboard from './components/Customer/cus';
import Admin from "./components/Admin/admin";
import './App.css';
function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/supplier" element={<SupplierDashboard />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/customer" element={<CustomerDashboard />} />
          </Routes>
           </main>
     </div>
    </Router>
  );
}
export default App;
