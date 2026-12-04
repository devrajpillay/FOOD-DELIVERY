import { useContext } from "react";
import { Minus, Plus } from "lucide-react";
import { StoreContext } from "../../context/StoreContext";
import DishImage from "../DishImage/DishImage";
import { money } from "../../services/api";
import "./FoodItem.css";

export default function FoodItem({ dish, canOrder = true }) {
  const { cartItems, addToCart, removeFromCart } = useContext(StoreContext);
  const { _id, name, price, description, image, category, cuisine } = dish;
  const quantity = cartItems[_id] || 0;
  return (
    <article className="dish-card">
      <div className="dish-photo"><DishImage image={image} alt={name} /></div>
      <div className="dish-details">
        <span className="dish-category">{[cuisine, category === "Deserts" ? "Desserts" : category].filter(Boolean).join(" · ")}</span>
        <h4>{name}</h4>
        {description && description.toLowerCase() !== name.toLowerCase() && <p>{description}</p>}
        {canOrder && <div className="dish-bottom">
          <strong>{money(price)}</strong>
          <div className={`dish-controls ${quantity ? "has-quantity" : ""}`}>
            {quantity > 0 && <><button type="button" aria-label={`Remove one ${name}`} onClick={() => removeFromCart(_id)}><Minus size={16} /></button><span aria-live="polite">{quantity}</span></>}
            <button type="button" aria-label={`Add ${name} to basket`} onClick={() => addToCart(_id)} disabled={quantity >= 99}><Plus size={19} /></button>
          </div>
        </div>}
      </div>
    </article>
  );
}
