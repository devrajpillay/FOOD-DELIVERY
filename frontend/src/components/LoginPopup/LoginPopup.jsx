import { useContext, useEffect, useRef, useState } from "react";
import { ChefHat, X } from "lucide-react";
import { StoreContext } from "../../context/StoreContext";
import { api } from "../../services/api";
import "./LoginPopup.css";

export default function LoginPopup({ setShowLogin }) {
  const { signIn } = useContext(StoreContext);
  const dialog = useRef(null);
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    element.showModal();
    return () => { if (element.open) element.close(); previous?.focus(); };
  }, []);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const body = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const { token } = await api(register ? "/auth/register" : "/auth/login", { method: "POST", body });
      await signIn(token);
      setShowLogin(false);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog className="auth-dialog" ref={dialog} aria-labelledby="auth-title" onCancel={() => setShowLogin(false)}
      onClick={(event) => { if (event.target === dialog.current && !busy) setShowLogin(false); }}>
      <div className="auth-card">
        <button type="button" className="close-auth" aria-label="Close sign-in" onClick={() => setShowLogin(false)}><X size={22} /></button>
        <div className="auth-icon"><ChefHat size={25} /></div>
        <h2 id="auth-title">{register ? "Create an account" : "Sign in to Hiccups"}</h2>
        <p>{register ? "Save your basket and see your orders." : "Pick up where you left off."}</p>
        <form onSubmit={submit}>
          {register && <label>Name<input name="name" autoComplete="name" maxLength={100} required /></label>}
          <label>Email<input type="email" name="email" autoComplete="email" required /></label>
          <label>Password<input key={register ? "new" : "current"} type="password" name="password" autoComplete={register ? "new-password" : "current-password"}
            minLength={register ? 8 : undefined} maxLength={72} required /></label>
          {error && <p className="notice" role="alert">{error}</p>}
          <button className="primary-action" type="submit" disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Sign in"}</button>
        </form>
        <button type="button" className="text-button" disabled={busy} onClick={() => { setRegister(!register); setError(""); }}>
          {register ? "Already have an account? Sign in" : "New to Hiccups? Create an account"}
        </button>
      </div>
    </dialog>
  );
}
