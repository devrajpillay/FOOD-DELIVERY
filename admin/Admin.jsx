import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Activity, CalendarDays, ChefHat, CircleDollarSign, ClipboardList, ExternalLink,
  LayoutGrid, LogOut, Package, Pencil, Plus, RefreshCw, Search, ShieldCheck,
  ShoppingBag, Trash2, Truck, Upload, Utensils, X,
} from "lucide-react";
import cuisines from "../backend/config/cuisines.json";
import DishImage from "../frontend/src/components/DishImage/DishImage";
import { api, money } from "../frontend/src/services/api";
import "./admin.css";

const sessionKey = "hiccups.staff-session";
const statuses = ["Food Processing", "Out for delivery", "Delivered"];
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
const tabs = [
  { label: "Overview", path: "/admin", icon: LayoutGrid },
  { label: "Orders", path: "/admin/orders", icon: ClipboardList },
  { label: "Menu", path: "/admin/menu", icon: Utensils },
];

function Brand({ subtitle = "Kitchen operations" }) {
  return <div className="ops-brand">
    <span className="ops-brand-icon"><ChefHat size={25} /></span>
    <div><strong>hiccups<span>.</span></strong><small>{subtitle}</small></div>
  </div>;
}

function StaffLogin({ onLogin, initialError }) {
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { role, token } = await api("/auth/login", { method: "POST", body: Object.fromEntries(new FormData(event.currentTarget)) });
      if (role !== "admin") throw new Error("Use a Hiccups administrator account for this entrance.");
      onLogin(token);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="ops-login">
      <div className="ops-login-scene">
        <Link to="/" aria-label="Back to Hiccups storefront"><Brand /></Link>
        <div><div className="ops-login-label"><ShieldCheck size={16} /> STAFF ACCESS</div>
          <h1>Behind<br />the <em>pass.</em></h1>
          <p>Manage the menu and keep orders moving from kitchen to doorstep.</p></div>
        <Link className="ops-back" to="/">Visit storefront <ExternalLink size={15} /></Link>
      </div>
      <section className="ops-login-body" aria-labelledby="staff-signin">
        <div className="ops-login-card">
          <span className="ops-login-emblem"><ShieldCheck size={25} /></span>
          <h2 id="staff-signin">Staff sign-in</h2>
          <p>Enter your Hiccups administrator credentials.</p>
          <form onSubmit={submit}>
            <label>Email address<input name="email" type="email" autoComplete="username" required placeholder="you@example.com" /></label>
            <label>Password<input name="password" type="password" autoComplete="current-password" required placeholder="Enter password" /></label>
            {error && <p className="ops-error" role="alert">{error}</p>}
            <button className="ops-primary" type="submit" disabled={busy}>{busy ? "Signing in…" : "Open dashboard"}</button>
          </form>
        </div>
      </section>
    </main>
  );
}

function OrderStatus({ status }) {
  const tone = status === "Delivered" ? "complete" : status === "Out for delivery" ? "transit" : "progress";
  return <span className={`ops-status ${tone}`}>{status}</span>;
}

function OrderTable({ orders, manage, update, pending }) {
  if (!orders.length) return <div className="ops-empty"><Package size={26} /><strong>No orders to show</strong><span>{manage ? "Try a different search or status." : "New orders will appear here as customers check out."}</span></div>;
  return (
    <div className="ops-table-wrap">
      <table className="ops-table">
        <thead><tr><th scope="col">Order</th><th scope="col">Customer</th><th scope="col">Amount</th><th scope="col">Status</th>{manage && <th scope="col">Update status</th>}</tr></thead>
        <tbody>{orders.map((order) => (
          <tr key={order._id}>
            <td><strong>#{order._id.slice(-7).toUpperCase()}</strong><span>{dateFormat.format(new Date(order.date))}</span>
              {manage && <details className="ops-order-details"><summary>Order details</summary><ul>{order.items.map((item, index) => <li key={item._id || index}>{item.quantity} × {item.name}</li>)}</ul><p>{[order.address?.street, order.address?.city, order.address?.state, order.address?.zipcode, order.address?.country].filter(Boolean).join(", ")}</p><p>{order.address?.phone}</p></details>}
            </td>
            <td><strong>{[order.address?.firstName, order.address?.lastName].filter(Boolean).join(" ") || "Customer"}</strong>{manage && <span>{order.address?.email}</span>}</td>
            <td><strong>{money(order.amount)}</strong></td>
            <td><OrderStatus status={order.status} /></td>
            {manage && <td><select aria-label={`Status for order ${order._id.slice(-7)}`} disabled={Boolean(pending)} value={order.status}
              onChange={(event) => update(order._id, event.target.value)}>
              {!statuses.includes(order.status) && <option value={order.status}>{order.status}</option>}
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select></td>}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function Overview({ orders, menu }) {
  const active = orders.filter((order) => order.status !== "Delivered").length;
  const booked = orders.reduce((sum, order) => sum + order.amount, 0);
  const weekdays = new Intl.DateTimeFormat(undefined, { weekday: "short" });
  const days = Array.from({ length: 7 }, (_day, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = date.toDateString();
    return { date, count: orders.filter((order) => new Date(order.date).toDateString() === key).length };
  });
  const max = Math.max(...days.map((day) => day.count), 1);
  const metrics = [
    { label: "Total orders", value: orders.length, icon: ShoppingBag, tone: "orange" },
    { label: "Active orders", value: active, icon: Truck, tone: "green" },
    { label: "Order value", value: money(booked), icon: CircleDollarSign, tone: "yellow" },
    { label: "Menu items", value: menu.length, icon: Utensils, tone: "purple" },
  ];
  return <>
    <div className="ops-metrics">
      {metrics.map(({ label, value, icon: Icon, tone }) => <article className="ops-metric" key={label}>
        <span className={`ops-metric-icon ${tone}`}><Icon size={21} /></span><p>{label}</p><strong>{value}</strong>
      </article>)}
    </div>
    <div className="ops-insights">
      <section className="ops-panel ops-activity">
        <div className="ops-panel-heading"><div><h2>Order activity</h2><p>Orders placed over the last 7 days</p></div><Activity size={22} /></div>
        <div className="ops-chart" aria-label="Order totals by day">
          {days.map(({ date, count }) => <div className="ops-chart-day" key={date.toDateString()} aria-label={`${dateFormat.format(date)}, ${count} orders`}>
            <div className="ops-chart-slot"><div className="ops-chart-bar" style={{ "--bar-height": `${count / max * 100}%` }}><span>{count}</span></div></div>
            <span>{weekdays.format(date)}</span>
          </div>)}
        </div>
      </section>
      <section className="ops-panel ops-pipeline">
        <div className="ops-panel-heading"><div><h2>Fulfillment</h2><p>Current order status</p></div><Truck size={22} /></div>
        {statuses.map((status) => {
          const count = orders.filter((order) => order.status === status).length;
          return <div className="ops-pipeline-row" key={status}>
            <div><OrderStatus status={status} /><strong>{count}</strong></div>
            <progress aria-label={status} value={count} max={Math.max(orders.length, 1)} />
          </div>;
        })}
      </section>
    </div>
    <section className="ops-panel">
      <div className="ops-panel-heading"><div><h2>Recent orders</h2><p>Latest activity in the kitchen</p></div><Link className="ops-secondary" to="/admin/orders">All orders</Link></div>
      <OrderTable orders={orders.slice(0, 5)} />
    </section>
  </>;
}

function Orders({ orders, update, pending }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const query = search.trim().toLowerCase();
  const filtered = orders.filter((order) => (
    (!status || status === order.status) &&
    (!query || [order._id, order.address?.firstName, order.address?.lastName, order.address?.email,
      ...order.items.map((item) => item.name)].join(" ").toLowerCase().includes(query.replace(/^#/, "")))
  ));

  return <section className="ops-panel">
    <div className="ops-panel-heading"><div><h2>Order queue</h2><p>{filtered.length} of {orders.length} orders</p></div></div>
    <div className="ops-filters">
      <label className="ops-search"><Search size={19} /><input type="search" placeholder="Search orders or customers" aria-label="Search orders or customers" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
      <select aria-label="Filter by order status" value={status} onChange={(event) => setStatus(event.target.value)}>
        <option value="">All statuses</option>{statuses.map((item) => <option key={item}>{item}</option>)}
      </select>
    </div>
    <OrderTable orders={filtered} manage update={update} pending={pending} />
  </section>;
}

function DishDialog({ dish, close, save, remove }) {
  const dialog = useRef(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const deleting = Boolean(remove);
  const title = deleting ? "Remove dish?" : dish ? "Edit dish" : "Add a dish";

  useEffect(() => {
    const element = dialog.current;
    const focused = document.activeElement;
    element.showModal();
    return () => { if (element.open) element.close(); if (focused?.isConnected) focused.focus(); };
  }, []);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (deleting) await remove(dish);
      else {
        const body = new FormData(event.currentTarget);
        if (!body.get("image")?.size) body.delete("image");
        await save(dish, body);
      }
      close();
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  }

  return <dialog ref={dialog} className="ops-dialog" aria-labelledby="dish-dialog-title" onCancel={(event) => { event.preventDefault(); if (!busy) close(); }}>
    <div className="ops-dialog-inner">
      <div className="ops-dialog-heading"><h2 id="dish-dialog-title">{title}</h2><button type="button" className="ops-icon-button" onClick={close} disabled={busy} aria-label="Close"><X size={20} /></button></div>
      <form onSubmit={submit}>
        {deleting ? <p>Remove <strong>{dish.name}</strong> from the storefront menu?</p> : <>
          <label>Dish name<input name="name" defaultValue={dish?.name || ""} maxLength={120} required /></label>
          <label>Description<textarea name="description" defaultValue={dish?.description || ""} maxLength={500} rows={3} required /></label>
          <div className="ops-field-pair">
            <label>Category<input name="category" defaultValue={dish?.category || ""} placeholder="e.g. Salad" maxLength={70} required /></label>
            <label>Price (USD)<input name="price" type="number" min=".01" max="10000" step=".01" defaultValue={dish?.price || ""} required /></label>
          </div>
          <label>Cuisine<select name="cuisine" defaultValue={dish?.cuisine || ""}>
            <option value="">Unassigned</option>{cuisines.map((item) => <option key={item}>{item}</option>)}
          </select></label>
          <label className="ops-upload"><span><Upload size={19} /> {dish ? "Replace image (optional)" : "Dish image"}</span>
            <input name="image" type="file" accept="image/png,image/jpeg,image/webp" required={!dish} /><small>PNG, JPG or WebP, up to 5 MB.</small></label>
        </>}
        {error && <p className="ops-error" role="alert">{error}</p>}
        <div className="ops-dialog-actions"><button type="button" className="ops-secondary" disabled={busy} onClick={close}>Cancel</button>
          <button type="submit" className={deleting ? "ops-danger" : "ops-primary"} disabled={busy}>{busy ? "Working…" : deleting ? "Remove dish" : "Save dish"}</button></div>
      </form>
    </div>
  </dialog>;
}

function Menu({ menu, save, remove }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [dialog, setDialog] = useState(null);
  const categories = [...new Set(menu.map((dish) => dish.category))].sort();
  const filtered = menu.filter((dish) => (!category || dish.category === category) &&
    (!cuisine || dish.cuisine === cuisine) &&
    `${dish.name} ${dish.description}`.toLowerCase().includes(search.trim().toLowerCase()));

  return <section className="ops-panel">
    <div className="ops-panel-heading">
      <div><h2>Menu catalog</h2><p>{filtered.length} of {menu.length} dishes</p></div>
      <button className="ops-primary" type="button" onClick={() => setDialog({})}><Plus size={18} /> Add dish</button>
    </div>
    <div className="ops-filters">
      <label className="ops-search"><Search size={19} /><input type="search" placeholder="Search dishes" aria-label="Search dishes" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
      <select value={cuisine} aria-label="Filter by cuisine" onChange={(event) => setCuisine(event.target.value)}>
        <option value="">All cuisines</option>{cuisines.map((item) => <option key={item}>{item}</option>)}
      </select>
      <select value={category} aria-label="Filter by category" onChange={(event) => setCategory(event.target.value)}>
        <option value="">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}
      </select>
    </div>
    {!filtered.length ? <div className="ops-empty"><Utensils size={24} /><strong>No dishes to show</strong><span>Add a dish or change the filters.</span></div> :
      <div className="ops-table-wrap"><table className="ops-table">
        <thead><tr><th scope="col">Dish</th><th scope="col">Cuisine</th><th scope="col">Category</th><th scope="col">Price</th><th scope="col">Actions</th></tr></thead>
        <tbody>{filtered.map((dish) => <tr key={dish._id}>
          <td><div className="ops-table-dish"><DishImage image={dish.image} /><strong>{dish.name}</strong></div></td>
          <td>{dish.cuisine || "—"}</td><td>{dish.category === "Deserts" ? "Desserts" : dish.category}</td><td>{money(dish.price)}</td>
          <td><div className="ops-row-actions">
            <button type="button" className="ops-icon-button" aria-label={`Edit ${dish.name}`} onClick={() => setDialog({ dish })}><Pencil size={16} /></button>
            <button type="button" className="ops-icon-button delete" aria-label={`Remove ${dish.name}`} onClick={() => setDialog({ dish, deleting: true })}><Trash2 size={16} /></button>
          </div></td>
        </tr>)}</tbody>
      </table></div>}
    {dialog && <DishDialog dish={dialog.dish} close={() => setDialog(null)} save={save} remove={dialog.deleting ? remove : undefined} />}
  </section>;
}

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(sessionKey) || "");
  const [staff, setStaff] = useState(null);
  const [orders, setOrders] = useState([]);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const tab = tabs.find(({ path }) => path === location.pathname.replace(/\/$/, ""))?.label || "Overview";

  const logout = useCallback((message = "") => {
    sessionStorage.removeItem(sessionKey);
    setToken("");
    setStaff(null);
    setOrders([]);
    setMenu([]);
    setLoading(false);
    setError(message);
    setNotice("");
  }, []);

  const refresh = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [user, orderResult, menuResult] = await Promise.all([api("/auth/me", { token }), api("/order/list", { token }), api("/food/list")]);
      if (user.role !== "admin") { logout("Staff access is required."); return; }
      setStaff(user);
      setOrders(orderResult.data);
      setMenu(menuResult.data);
    } catch (failure) {
      if (failure.status === 401 || failure.status === 403) logout("Your staff session has ended. Sign in again.");
      else setError(failure.message);
    } finally {
      setLoading(false);
    }
  }, [token, logout]);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    document.title = "Hiccups Admin — Kitchen operations";
    return () => { document.title = "Hiccups — Good food. Good mood."; };
  }, []);

  function login(nextToken) {
    setLoading(true);
    sessionStorage.setItem(sessionKey, nextToken);
    setToken(nextToken);
  }

  async function update(orderId, status) {
    setPending(orderId);
    setError("");
    setNotice("");
    try {
      const { data } = await api("/order/status", { method: "POST", token, body: { orderId, status } });
      setOrders((current) => current.map((order) => order._id === orderId ? data : order));
      setNotice("Order status updated.");
    } catch (failure) {
      if (failure.status === 401 || failure.status === 403) logout("Your staff session has ended. Sign in again.");
      else setError(failure.message);
    } finally {
      setPending("");
    }
  }

  async function save(dish, body) {
    try {
      const { data } = await api(dish ? `/food/${dish._id}` : "/food/add", { method: dish ? "PATCH" : "POST", token, body });
      setMenu((current) => dish ? current.map((item) => item._id === dish._id ? data : item) : [...current, data]);
      setNotice(dish ? "Dish updated." : "Dish added to the menu.");
    } catch (failure) {
      if (failure.status === 401 || failure.status === 403) logout("Your staff session has ended. Sign in again.");
      throw failure;
    }
  }

  async function remove(dish) {
    try {
      await api("/food/remove", { method: "POST", token, body: { id: dish._id } });
      setMenu((current) => current.filter((item) => item._id !== dish._id));
      setNotice("Dish removed from the menu.");
    } catch (failure) {
      if (failure.status === 401 || failure.status === 403) logout("Your staff session has ended. Sign in again.");
      throw failure;
    }
  }

  if (!token) return <StaffLogin onLogin={login} initialError={error} />;
  if (!staff) return <main className="ops-verifying"><Brand />{error ? <>
    <p className="ops-error" role="alert">{error}</p><button className="ops-primary" onClick={refresh}>Retry</button><button className="ops-secondary" onClick={() => logout()}>Sign out</button>
  </> : <p role="status">Checking staff access…</p>}</main>;

  return (
    <div className="ops-shell">
      <aside className="ops-sidebar">
        <Link to="/admin"><Brand /></Link>
        <nav aria-label="Admin navigation">
          {tabs.map(({ label, path, icon: Icon }) => <NavLink key={path} to={path} end={path === "/admin"} onClick={() => { setError(""); setNotice(""); }}><Icon size={19} /> {label}</NavLink>)}
        </nav>
        <div className="ops-sidebar-bottom">
          <Link to="/"><ExternalLink size={18} /> <span>View storefront</span></Link>
          <button type="button" onClick={() => { logout(); navigate("/admin", { replace: true }); }}><LogOut size={19} /> <span>Sign out</span></button>
        </div>
      </aside>
      <main className="ops-main">
        <header className="ops-topbar"><span><ShieldCheck size={17} /> Staff workspace</span><div className="ops-user"><span aria-hidden="true">{staff.name.charAt(0).toUpperCase()}</span><strong>{staff.name}</strong></div></header>
        <div className="ops-content">
          <div className="ops-page-heading">
            <div><p className="ops-overline"><span /> KITCHEN OPERATIONS</p><h1>{tab === "Overview" ? "Kitchen overview" : tab === "Orders" ? "Orders" : "Menu management"}</h1>
              <p>{tab === "Overview" ? "See what’s moving through your kitchen." : tab === "Orders" ? "Review customer orders and update delivery status." : "Add, edit, and remove dishes from the storefront."}</p></div>
            <div className="ops-heading-actions"><span className="ops-date"><CalendarDays size={17} /> {dateFormat.format(new Date())}</span>
              <button className="ops-secondary" type="button" disabled={loading || Boolean(pending)} onClick={() => { setNotice(""); refresh(); }}><RefreshCw size={16} /> {loading ? "Refreshing…" : "Refresh"}</button></div>
          </div>
          {error && <p className="ops-error" role="alert">{error}</p>}
          {notice && <p className="ops-notice" role="status">{notice}</p>}
          {tab === "Overview" ? <Overview orders={orders} menu={menu} /> : tab === "Orders" ? <Orders orders={orders} update={update} pending={pending} /> : <Menu menu={menu} save={save} remove={remove} />}
        </div>
      </main>
    </div>
  );
}
