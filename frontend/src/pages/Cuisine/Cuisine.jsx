import { useState } from "react";
import { Link } from "react-router-dom";
import { Flame, MapPin, Search } from "lucide-react";
import { INDIAN_CUISINE_LIST, REGIONS, NUTRITION_TYPES } from "../../data/indianCuisine";
import cuisineImage from "../HOME/media/cuisine.webp";
import "./Cuisine.css";

export default function Cuisine() {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("All");
  const [nutrition, setNutrition] = useState("All");
  const query = search.trim().toLowerCase();
  const filtered = INDIAN_CUISINE_LIST.filter((item) => (
    (!query || item.name.toLowerCase().includes(query)) &&
    (region === "All" || item.region === region) &&
    (nutrition === "All" || item.benefits.includes(nutrition))
  ));

  return (
    <section className="flow-page cuisine-page" aria-labelledby="cuisine-title">
      <header className="cuisine-header">
        <img src={cuisineImage} alt="" />
        <div>
          <p className="section-kicker"><Flame size={16} /> THE REGIONAL TABLE</p>
          <h1 id="cuisine-title">A taste of <em>India.</em></h1>
          <p>Explore vegetarian favorites from across India, from North Indian paneer to South Indian dosa.</p>
        </div>
      </header>
      <div className="cuisine-toolbar">
        <label className="cuisine-search"><Search size={19} /><input type="search" placeholder="Find a regional dish" aria-label="Search regional dishes" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <select aria-label="Filter by region" value={region} onChange={(event) => setRegion(event.target.value)}>
          {REGIONS.map((item) => <option key={item} value={item}>{item === "All" ? "All regions" : item}</option>)}
        </select>
        <select aria-label="Filter by nutrition" value={nutrition} onChange={(event) => setNutrition(event.target.value)}>
          {NUTRITION_TYPES.map((item) => <option key={item} value={item}>{item === "All" ? "All nutrients" : item}</option>)}
        </select>
      </div>
      <p className="cuisine-results" aria-live="polite">{filtered.length} {filtered.length === 1 ? "dish" : "dishes"}</p>
      <div className="cuisine-grid">
        {!filtered.length ? <p>No dishes match your filters.</p> : filtered.map((item) => (
          <article key={item.id} className="cuisine-card">
            <p><MapPin size={16} /> {item.region} India</p>
            <h2>{item.name}</h2>
            <ul aria-label="Nutrients">{item.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}</ul>
          </article>
        ))}
      </div>
      <Link className="primary-action cuisine-back" to="/#explore-menu">Browse the delivery menu</Link>
    </section>
  );
}
