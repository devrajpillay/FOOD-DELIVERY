import { useState, useEffect, useContext } from "react";
import { StoreContext } from "./context/StoreContext";
import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import HOME from "./pages/HOME/HOME";
import Cart from "./pages/Cart/Cart";
import PlaceOrder from "./pages/PlaceOrder/PlaceOrder";
import Footer from "./components/Footer/Footer";
import LoginPopup from "./components/LoginPopup/LoginPopup";
import NutritionAnalyzer from "./features/NutritionAnalyzer/NutritionAnalyzer";
import Cuisine from "./pages/Cuisine/Cuisine";
import AdminPanel from "./pages/AdminPanel/AdminPanel";
import AdminLogin from "./pages/AdminLogin/AdminLogin";
import MyOrders from "./pages/MyOrders/MyOrders";
import Orders from "./pages/Orders/Orders";
import { initSmoothScroll } from "./gsap/smoothScroll";
import { registerScrollAnimations } from "./gsap/scrollAnimations";

const App = () => {
  const [showLogin, setShowLogin] = useState(false);
  const { url } = useContext(StoreContext);
  useEffect(() => {
    // Initialize smooth scrolling
    const smoothScrollCleanup = initSmoothScroll();

    // Initialize scroll animations after a brief delay
    const timer = setTimeout(() => {
      const scrollCleanup = registerScrollAnimations();

      return () => {
        if (typeof scrollCleanup === "function") scrollCleanup();
      };
    }, 100);

    return () => {
      clearTimeout(timer);
      if (typeof smoothScrollCleanup === "function") smoothScrollCleanup();
    };
  }, []);

  return (
    <>
      {showLogin ? <LoginPopup setShowLogin={setShowLogin} /> : null}
      <div className="app">
        <Navbar setShowLogin={setShowLogin} />
        <Routes>
          <Route path="/" element={<HOME />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order" element={<PlaceOrder />} />
          <Route path="/scan" element={<NutritionAnalyzer />} />
          <Route path="/cuisine" element={<Cuisine />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/myorders" element={<MyOrders />} />
          <Route path="/orders" element={<Orders url={url} />} />
        </Routes>
      </div>
      <Footer />
    </>
  );
};

export default App;
