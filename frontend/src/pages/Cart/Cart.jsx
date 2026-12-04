import { useContext } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { StoreContext } from "../../context/StoreContext";
import DishImage from "../../components/DishImage/DishImage";
import { money } from "../../services/api";
import "./Cart.css";

export function BasketTotals({ subtotal }) {
  return <dl className="basket-totals">
    <div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
    <div><dt>Delivery</dt><dd>{money(2)}</dd></div>
    <div><dt>Total</dt><dd>{money(subtotal + 2)}</dd></div>
  </dl>;
}

export default function Cart() {
  const { cartItems, basket, count, subtotal, cartPending, removeFromCart, addToCart, menuState, fetchMenu, cartError } = useContext(StoreContext);
  return (
    <section className="flow-page" aria-labelledby="cart-title">
      <p className="section-kicker"><ShoppingBag size={16} /> YOUR BASKET</p>
      <h1 id="cart-title">Ready to order?</h1>
      {cartError && <p className="notice" role="alert">{cartError}</p>}
      {menuState.error ? <div className="notice" role="alert">{menuState.error} <button className="text-button" type="button" onClick={fetchMenu}>Retry</button></div> :
        menuState.loading || (!basket.length && cartPending > 0) ? <p role="status">Loading your basket…</p> :
        !basket.length ? <div className="flow-empty"><h2>Your basket is empty.</h2><p>Find something good on the menu.</p><Link className="primary-action" to="/#explore-menu">Browse the menu</Link></div> : (
          <div className="flow-layout">
            <div className="flow-card basket-list">
              {basket.map((dish) => <article className="basket-row" key={dish._id}>
                <DishImage image={dish.image} />
                <div><h2>{dish.name}</h2><p>{money(dish.price)} each</p></div>
                <div className="dish-controls has-quantity">
                  <button type="button" aria-label={`Remove one ${dish.name}`} onClick={() => removeFromCart(dish._id)}><Minus size={16} /></button>
                  <span>{cartItems[dish._id]}</span>
                  <button type="button" aria-label={`Add ${dish.name} to basket`} disabled={cartItems[dish._id] >= 99} onClick={() => addToCart(dish._id)}><Plus size={16} /></button>
                </div>
              </article>)}
            </div>
            <aside className="flow-card flow-summary">
              <h2>Order summary</h2><p>{count} {count === 1 ? "item" : "items"}</p>
              <BasketTotals subtotal={subtotal} />
              {cartPending > 0 ? <button className="primary-action" type="button" disabled>Updating basket…</button> :
                <Link className="primary-action" to="/order">Continue to checkout</Link>}
              <Link className="text-button" to="/#explore-menu">Keep browsing</Link>
            </aside>
          </div>
        )}
    </section>
  );
}
