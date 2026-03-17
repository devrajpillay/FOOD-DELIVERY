import "./Navbar.css";
import { assets } from "../../assets/assets";
import { useContext, useState, useEffect } from "react";
import {
  Link,
  useLocation,
  useSearchParams,
  useNavigate,
} from "react-router-dom";
import { StoreContext } from "../../context/StoreContext";
import { User, LogOut, ShoppingBag, Search, ShoppingCart } from "lucide-react";

const Navbar = ({ setShowLogin }) => {
  const [menu, setMENU] = useState("HOME");
  const { getTotalCartAmount, token, setToken } = useContext(StoreContext);

  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Highlight active menu item based on URL path
  useEffect(() => {
    const path = location.pathname;
    if (path === "/") setMENU("HOME");
    else if (path === "/scan")
      setMENU(searchParams.get("mode") === "upload" ? "UPLOAD" : "AI CAMERA");
    else if (path === "/cuisine") setMENU("CUISINE");
    else setMENU("");
  }, [location.pathname, location.search, searchParams]);

  // Handle User Logout
  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/">
        {/* <img src={assets.hiccups} alt="Logo" className="hiccups-logo" style={innerHeight} /> */}
      </Link>

      <ul className="navbar-menu">
        <Link to="/" className={menu === "HOME" ? "active" : ""}>
          Home
        </Link>
        <Link to="/scan" className={menu === "AI CAMERA" ? "active" : ""}>
          AI Camera
        </Link>
        <Link
          to="/scan?mode=upload"
          className={menu === "UPLOAD" ? "active" : ""}
        >
          Upload
        </Link>
        <Link to="/cuisine" className={menu === "CUISINE" ? "active" : ""}>
          Indian Cuisine
        </Link>
        <a href="#explore-menu" className={menu === "MENU" ? "active" : ""}>
          Menu
        </a>
        <a href="#footer" className={menu === "CONTACT-US" ? "active" : ""}>
          Contact
        </a>
      </ul>

      <div className="navbar-right">
        {/* Search Icon */}
        <div className="navbar-icon-wrapper">
          <Search
            size={22}
            className="text-gray-600 hover:text-orange-600 transition cursor-pointer"
          />
        </div>

        {/* Cart Icon */}
        <div className="navbar-search-icon">
          <Link to="/cart">
            <ShoppingCart
              size={24}
              className="text-gray-600 hover:text-orange-600 transition"
            />
          </Link>
          <div className={getTotalCartAmount() === 0 ? "" : "dot"}></div>
        </div>

        {/* Auth Section */}
        {!token ? (
          <button
            className="navbar-signin-btn"
            onClick={() => setShowLogin(true)}
          >
            Sign In
          </button>
        ) : (
          <div className="navbar-profile group relative">
            <div className="profile-icon-circle">
              <User
                size={20}
                className="text-gray-700 group-hover:text-orange-600 transition"
              />
            </div>

            {/* Profile Dropdown */}
            <ul className="nav-profile-dropdown shadow-2xl">
              <li
                onClick={() => navigate("/myorders")}
                className="dropdown-item"
              >
                <ShoppingBag size={18} className="text-orange-500" />
                <p>Orders</p>
              </li>
              <hr />
              <li onClick={logout} className="dropdown-item text-red-600">
                <LogOut size={18} />
                <p>Logout</p>
              </li>
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
