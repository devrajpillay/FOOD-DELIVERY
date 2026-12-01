import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Package, RefreshCw } from "lucide-react";
import { StoreContext } from "../../context/StoreContext";
import { api, money } from "../../services/api";
import "./MyOrders.css";

export default function MyOrders({ openLogin }) {
  const { token, signOut } = useContext(StoreContext);
  const request = useRef(null);
  const [history, setHistory] = useState({ token: "", orders: [] });
  const orders = history.token === token ? history.orders : [];
  const [busy, setBusy] = useState(Boolean(token));
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!token) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError("");
    try {
      const { data } = await api("/order/userorders", { method: "POST", token, signal: controller.signal });
      if (!controller.signal.aborted) setHistory({ token, orders: data });
    } catch (failure) {
      if (controller.signal.aborted) return;
      if (failure.status === 401) signOut();
      setError(failure.message);
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }, [token, signOut]);

  useEffect(() => {
    refresh();
    return () => request.current?.abort();
  }, [refresh]);

  return (
    <section className="flow-page" aria-labelledby="orders-title">
      <p className="section-kicker"><Package size={16} /> ACCOUNT</p>
      <h1 id="orders-title">My orders</h1>
      {!token ? <div className="flow-empty"><p>Sign in to see your order history.</p><button className="primary-action" onClick={openLogin} type="button">Sign in</button></div> :
        <>
          <button className="soft-action refresh-orders" type="button" onClick={refresh} disabled={busy}><RefreshCw size={16} /> {busy ? "Refreshing…" : "Refresh status"}</button>
          {error ? <p className="notice" role="alert">{error}</p> : !orders.length && !busy ?
            <div className="flow-empty"><h2>No orders yet.</h2><p>Your orders will appear here after checkout.</p><Link className="primary-action" to="/#explore-menu">Explore the menu</Link></div> : (
              <div className="order-history" aria-live="polite">
                {orders.map((order) => (
                  <article className="flow-card history-row" key={order._id}>
                    <div><h2>Order #{order._id.slice(-7).toUpperCase()}</h2><p>{new Date(order.date).toLocaleDateString(undefined, { dateStyle: "medium" })}</p></div>
                    <div><p>{order.items.map(({ name, quantity }) => `${name} × ${quantity}`).join(", ")}</p><strong>{money(order.amount)}</strong></div>
                    <span className="history-status">{order.status}</span>
                  </article>
                ))}
              </div>
            )}
        </>}
    </section>
  );
}
