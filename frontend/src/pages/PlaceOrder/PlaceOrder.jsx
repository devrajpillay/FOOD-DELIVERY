import { useContext, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, MapPin, Truck } from "lucide-react";
import { StoreContext } from "../../context/StoreContext";
import { api } from "../../services/api";
import { BasketTotals } from "../Cart/Cart";
import "./PlaceOrder.css";

const fields = [
  ["firstName", "First name", "given-name"], ["lastName", "Last name", "family-name"],
  ["email", "Email address", "email", "email"], ["phone", "Phone number", "tel", "tel"],
  ["street", "Street address", "street-address"], ["city", "City", "address-level2"],
  ["state", "State or region", "address-level1"], ["zipcode", "Postal code", "postal-code"],
  ["country", "Country", "country-name"],
];

export default function PlaceOrder({ openLogin }) {
  const { subtotal, token, basket, cartItems, cartPending, menuState, clearBasket } = useContext(StoreContext);
  const checkoutId = useRef(null);
  const requestInFlight = useRef(false);
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (!token || !basket.length || cartPending || requestInFlight.current) return;
    checkoutId.current ||= Array.from(crypto.getRandomValues(new Uint32Array(4)), (value) => value.toString(16).padStart(8, "0")).join("");
    requestInFlight.current = true;
    setBusy(true);
    setError("");
    const address = Object.fromEntries(new FormData(event.currentTarget));
    const items = basket.map(({ _id }) => ({ id: _id, quantity: cartItems[_id] }));
    try {
      const { data } = await api("/order/place", {
        token, method: "POST", headers: { "Idempotency-Key": checkoutId.current }, body: { address, items, paymentMethod: "cod" },
      });
      setOrder(data);
      clearBasket();
    } catch (failure) {
      setError(failure.message);
    } finally {
      requestInFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <section className="flow-page" aria-labelledby="checkout-title">
      <p className="section-kicker"><MapPin size={16} /> CHECKOUT</p>
      <h1 id="checkout-title">{order ? "You’re all set." : "Delivery details"}</h1>
      {order ? <div className="flow-empty order-confirmation">
        <CheckCircle2 size={34} /><div><h2>Order placed</h2><p>Order #{order._id.slice(-7).toUpperCase()} is with the kitchen. Pay when your meal arrives.</p>
          <Link className="primary-action" to="/myorders">View my orders</Link></div>
      </div> : menuState.loading || cartPending > 0 ? <p role="status">Loading your basket…</p> :
        !basket.length ? <div className="flow-empty"><h2>{menuState.error ? "The menu is unavailable." : "Your basket is empty."}</h2>
          <Link className="primary-action" to="/#explore-menu">Browse the menu</Link></div> :
        !token ? <div className="flow-empty"><h2>Sign in to finish your order.</h2><p>Your basket will be saved to your account.</p>
          <button className="primary-action" type="button" onClick={openLogin}>Sign in or create an account</button></div> : (
          <form className="flow-layout" onSubmit={submit}>
            <div className="flow-card delivery-fields">
              {fields.map(([name, label, autoComplete, type = "text"]) => (
                <label key={name} className={name === "street" ? "wide-field" : ""}>{label}
                  <input name={name} type={type} autoComplete={autoComplete} maxLength={180} required />
                </label>
              ))}
            </div>
            <aside className="flow-card flow-summary">
              <h2>Order summary</h2>
              <BasketTotals subtotal={subtotal} />
              <p className="cash-payment"><Truck size={20} /> Cash on delivery</p>
              {error && <p className="notice" role="alert">{error}</p>}
              <button className="primary-action" type="submit" disabled={busy}>{busy ? "Placing order…" : "Place order"}</button>
              <Link className="text-button" to="/cart">Return to basket</Link>
            </aside>
          </form>
        )}
    </section>
  );
}
