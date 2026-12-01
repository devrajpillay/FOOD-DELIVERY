import { useContext, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChefHat, ChevronDown, Menu, ShoppingBag, User, X } from "lucide-react";
import { StoreContext } from "../../context/StoreContext";
import "./Navbar.css";

export default function Navbar({ setShowLogin }) {
  const { count, token, signOut } = useContext(StoreContext);
  const [expanded, setExpanded] = useState(false);
  const location = useLocation();
  const close = () => setExpanded(false);

  return (
    <header className="store-header">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <nav className="store-nav" aria-label="Main navigation">
        <Link className="wordmark" to="/" onClick={close}><span><ChefHat size={21} /></span> hiccups<span className="brand-dot">.</span></Link>
        <div className={`store-links ${expanded ? "is-open" : ""}`} id="store-links">
          <NavLink end to="/" onClick={close} className={({ isActive }) => isActive && !location.hash ? "current" : ""}>Home</NavLink>
          <Link to="/#explore-menu" onClick={close} className={location.hash === "#explore-menu" ? "current" : ""}>Menu</Link>
          <NavLink to="/cuisine" onClick={close}>Indian Cuisine</NavLink>
          <NavLink to="/scan" onClick={close}>Meal Scanner</NavLink>
        </div>
        <div className="store-actions">
          <Link to="/cart" className="bag-link" aria-label={`Basket, ${count} items`} onClick={close}>
            <ShoppingBag size={19} /><span>{count}</span>
          </Link>
          {token ? (
            <details className="store-account" key={location.key}>
              <summary aria-label="Account"><User size={18} /><ChevronDown size={13} /></summary>
              <div><Link to="/myorders">My orders</Link><button type="button" onClick={signOut}>Sign out</button></div>
            </details>
          ) : <button className="signin-button" type="button" onClick={() => { close(); setShowLogin(true); }}>Sign in</button>}
          <button className="mobile-nav-toggle" type="button" aria-expanded={expanded} aria-controls="store-links"
            aria-label={expanded ? "Close navigation" : "Open navigation"} onClick={() => setExpanded(!expanded)}>
            {expanded ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>
    </header>
  );
}
