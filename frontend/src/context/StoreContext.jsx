import { createContext, useCallback, useEffect, useRef, useState } from "react";
import { api } from "../services/api";

export const StoreContext = createContext(null);
const guestKey = "hiccups.guest-basket";

function guestBasket() {
  try {
    return JSON.parse(localStorage.getItem(guestKey)) ?? {};
  } catch {
    return {};
  }
}

export default function StoreContextProvider({ children }) {
  const session = useRef(localStorage.getItem("token") || "");
  const queue = useRef(Promise.resolve());
  const [token, setToken] = useState(session.current);
  const [cartItems, setCartItems] = useState(guestBasket);
  const [food_list, setFoodList] = useState([]);
  const [menuState, setMenuState] = useState({ loading: true, error: "" });
  const [cartError, setCartError] = useState("");
  const [cartPending, setCartPending] = useState(0);

  const fetchMenu = useCallback(async () => {
    setMenuState({ loading: true, error: "" });
    try {
      const { data } = await api("/food/list", { signal: AbortSignal.timeout(6000) });
      if (!Array.isArray(data)) throw new Error("The live menu could not be read.");
      setFoodList(data);
      setMenuState({ loading: false, error: "" });
    } catch (error) {
      setMenuState({ loading: false, error: error.name === "TimeoutError" ? "The live menu took too long to load." : error.message });
    }
  }, []);

  const signOut = useCallback(() => {
    session.current = "";
    localStorage.removeItem("token");
    setToken("");
    setCartItems(guestBasket());
  }, []);

  useEffect(() => {
    const saved = session.current;
    if (!saved) return;
    setCartPending((count) => count + 1);
    api("/cart/get", { method: "POST", token: saved }).then(({ cartData }) => {
      if (session.current === saved) setCartItems(cartData);
    }).catch((error) => {
      if (session.current !== saved) return;
      if (error.status === 401) signOut();
      else setCartError(error.message);
    }).finally(() => setCartPending((count) => count - 1));
  }, [signOut]);

  async function signIn(nextToken) {
    const guest = Object.fromEntries(Object.entries(guestBasket()).filter(([, quantity]) => quantity > 0));
    const { cartData } = await (
      Object.keys(guest).length
        ? api("/cart/merge", { method: "POST", token: nextToken, body: { items: guest } })
        : api("/cart/get", { method: "POST", token: nextToken })
    );
    session.current = nextToken;
    localStorage.setItem("token", nextToken);
    localStorage.removeItem(guestKey);
    setCartItems(cartData);
    setToken(nextToken);
    setCartError("");
  }

  function changeCart(itemId, difference) {
    const current = session.current;
    setCartError("");
    if (!current) {
      const cart = guestBasket();
      const quantity = Math.min(99, Math.max(0, (cart[itemId] || 0) + difference));
      if (quantity) cart[itemId] = quantity;
      else delete cart[itemId];
      localStorage.setItem(guestKey, JSON.stringify(cart));
      setCartItems(cart);
      return;
    }
    setCartPending((count) => count + 1);
    queue.current = queue.current.then(async () => {
      if (session.current !== current) return;
      try {
        const { cartData } = await api(difference > 0 ? "/cart/add" : "/cart/remove", {
          method: "POST", token: current, body: { itemId },
        });
        if (session.current === current) setCartItems(cartData);
      } catch (error) {
        if (session.current !== current) return;
        if (error.status === 401) signOut();
        setCartError(error.message);
      }
    }).finally(() => setCartPending((count) => count - 1));
  }

  const basket = food_list.filter((dish) => cartItems[dish._id] > 0);
  const subtotal = basket.reduce((sum, dish) => sum + Math.round(dish.price * 100) * cartItems[dish._id], 0) / 100;
  const count = basket.reduce((sum, dish) => sum + cartItems[dish._id], 0);

  return (
    <StoreContext.Provider value={{
      food_list, cartItems, basket, subtotal, count, menuState, fetchMenu, cartError, cartPending,
      token, signIn, signOut,
      clearBasket: () => setCartItems({}),
      addToCart: (id) => changeCart(id, 1),
      removeFromCart: (id) => changeCart(id, -1),
    }}>
      {children}
    </StoreContext.Provider>
  );
}
