import { Link } from "react-router-dom";
import { ChefHat } from "lucide-react";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="store-footer" id="footer">
      <div className="footer-inner">
        <div>
          <Link className="wordmark" to="/"><span><ChefHat size={21} /></span> hiccups<span className="brand-dot">.</span></Link>
          <p>Good food for whatever you’re craving.</p>
        </div>
        <nav aria-label="Footer navigation">
          <Link to="/#explore-menu">Menu</Link><Link to="/cuisine">Indian Cuisine</Link><Link to="/myorders">My orders</Link><Link to="/admin">Staff sign-in</Link>
        </nav>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} Hiccups</div>
    </footer>
  );
}
