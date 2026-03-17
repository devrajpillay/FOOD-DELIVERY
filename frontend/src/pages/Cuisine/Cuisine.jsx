import { useState, useMemo } from 'react';
import { INDIAN_CUISINE_LIST, REGIONS, NUTRITION_TYPES } from '../../data/indianCuisine';
import './Cuisine.css';

export default function Cuisine() {
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('All');
  const [nutrition, setNutrition] = useState('All');

  const filtered = useMemo(() => {
    return INDIAN_CUISINE_LIST.filter((item) => {
      const matchSearch = !search.trim() || item.name.toLowerCase().includes(search.trim().toLowerCase());
      const matchRegion = region === 'All' || item.region === region;
      const matchNutrition = nutrition === 'All' || item.benefits.includes(nutrition);
      return matchSearch && matchRegion && matchNutrition;
    });
  }, [search, region, nutrition]);

  return (
    <div className="cuisine-page">
      <header className="cuisine-header">
        <h1 className="cuisine-title">All Indian Nutritious Cuisine</h1>
        <p className="cuisine-subtitle">Healthy vegetarian dishes from every region of India <span className="cuisine-devanagari" aria-hidden>— स्वास्थ्य</span></p>
      </header>

      <div className="cuisine-toolbar">
        <div className="cuisine-search-wrap">
          <span className="cuisine-search-icon" aria-hidden>🔍</span>
          <input
            type="search"
            placeholder="Search by dish name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="cuisine-search"
            aria-label="Search food by name"
          />
        </div>
        <div className="cuisine-filters">
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="cuisine-select"
            aria-label="Filter by region"
          >
            {REGIONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <select
            value={nutrition}
            onChange={(e) => setNutrition(e.target.value)}
            className="cuisine-select"
            aria-label="Filter by nutrition"
          >
            {NUTRITION_TYPES.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="cuisine-grid">
        {filtered.length === 0 ? (
          <p className="cuisine-empty">No dishes match your filters. Try a different search or region.</p>
        ) : (
          filtered.map((item) => (
            <article key={item.id} className="cuisine-card">
              <div className="cuisine-card-image-wrap">
                <img src={item.image} alt={item.name} className="cuisine-card-image" />
                <span className="cuisine-card-region">{item.region}</span>
              </div>
              <h3 className="cuisine-card-name">{item.name}</h3>
              <ul className="cuisine-card-benefits">
                {item.benefits.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
