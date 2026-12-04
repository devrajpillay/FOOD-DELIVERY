import { lazy, Suspense, useContext, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import Home from "./pages/HOME/HOME";
import Cart from "./pages/Cart/Cart";
import PlaceOrder from "./pages/PlaceOrder/PlaceOrder";
import Footer from "./components/Footer/Footer";
import LoginPopup from "./components/LoginPopup/LoginPopup";
import LoadingScreen from "./components/LoadingScreen/LoadingScreen";
import MyOrders from "./pages/MyOrders/MyOrders";
import { StoreContext } from "./context/StoreContext";
import "./App.css";

const NutritionAnalyzer = lazy(() => import("./features/NutritionAnalyzer/NutritionAnalyzer"));
const Cuisine = lazy(() => import("./pages/Cuisine/Cuisine"));
const Admin = lazy(() => import("../../admin/Admin"));

function Storefront() {
  const [showLogin, setShowLogin] = useState(false);
  const { pathname, hash } = useLocation();
  const { fetchMenu } = useContext(StoreContext);
  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);
  useEffect(() => {
    if (hash) {
      const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
      return () => cancelAnimationFrame(frame);
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname, hash]);

  return (
    <>
      <Navbar setShowLogin={setShowLogin} />
      {showLogin && <LoginPopup setShowLogin={setShowLogin} />}
      <main id="main-content">
        <Routes>
          <Route index element={<Home />} />
          <Route path="cart" element={<Cart />} />
          <Route path="order" element={<PlaceOrder openLogin={() => setShowLogin(true)} />} />
          <Route path="scan" element={<NutritionAnalyzer />} />
          <Route path="cuisine" element={<Cuisine />} />
          <Route path="myorders" element={<MyOrders openLogin={() => setShowLogin(true)} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        <Route path="/admin/*" element={<Admin />} />
        <Route path="/admin-login" element={<Navigate to="/admin" replace />} />
        <Route path="/orders" element={<Navigate to="/admin/orders" replace />} />
        <Route path="/*" element={<Storefront />} />
      </Routes>
    </Suspense>
  );
}
