import { useState } from "react";
import { Utensils } from "lucide-react";
import { imageUrl } from "../../services/api";
import "./DishImage.css";

const photos = import.meta.glob(["../../assets/food_*.png", "../../assets/cuisine-*.webp"], { eager: true, query: "?url", import: "default" });
const storedCopies = {
  "1773234882776food_6.png": "food_6.png",
  "1773236671536food_2.png": "food_2.png",
  "1773308942965food_1.png": "food_1.png",
  "1773309121545food_3.png": "food_3.png",
};

function Photo({ src, alt, loading }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <span className="missing-photo" role={alt ? "img" : undefined}
      aria-label={alt ? `${alt} photo unavailable` : undefined} aria-hidden={alt ? undefined : true}>
      <Utensils size={24} aria-hidden="true" />
    </span>;
  }
  return <img src={src} alt={alt} loading={loading} decoding="async" onError={() => setFailed(true)} />;
}

export default function DishImage({ image, alt = "", loading = "lazy" }) {
  const bundled = photos[`../../assets/${storedCopies[image] || image}`];
  const src = bundled || (image ? imageUrl(image) : "");
  return <Photo key={src} src={src} alt={alt} loading={loading} />;
}
