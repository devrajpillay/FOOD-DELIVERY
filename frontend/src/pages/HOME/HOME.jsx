import { lazy, Suspense, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, Check, ChefHat, Flame, ScanLine, Search, ShoppingBag, Sparkles, Utensils, X } from "lucide-react";
import gsap from "gsap";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { StoreContext } from "../../context/StoreContext";
import { menu_list } from "../../assets/menuCategories";
import { MenuLoading } from "../../components/LoadingScreen/LoadingScreen";
import DishImage from "../../components/DishImage/DishImage";
import cuisineNames from "../../../../backend/config/cuisines.json";
import savedCatalog from "../../../../backend/scripts/menu.json";
import BurgerFinale from "../../components/BurgerFinale/BurgerFinale";
import FoodItem from "../../components/FoodItem/FoodItem";
import heroImage from "./media/hero.webp";
import cuisineImage from "./media/cuisine.webp";
import "./HOME.css";

const HeroMotion = lazy(() => import("./HeroMotion"));
const cuisineFeatures = cuisineNames.map((name) => ({
  name,
  featured: savedCatalog.find(({ cuisine, image }) => cuisine === name && image.startsWith("cuisine-")),
}));
const featured = [...cuisineFeatures.map(({ featured: dish }) => dish.name), "Peri Peri Rolls", "Greek salad"]
  .map((name) => name.toLowerCase());
const categoryLabel = (category) => category === "Deserts" ? "Desserts" : category;
const firstPage = 8;
const savedDishes = savedCatalog.map((dish) => ({ ...dish, _id: dish.image }));

export default function Home() {
  const root = useRef(null);
  const searchInput = useRef(null);
  const [cuisine, setCuisine] = useState("");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(firstPage);
  const { food_list, menuState, fetchMenu, cartError } = useContext(StoreContext);
  const savedOnly = Boolean(menuState.error) || (!menuState.loading && !food_list.length);
  const dishes = savedOnly ? savedDishes : food_list;
  const cuisineDishes = useMemo(() => dishes.filter((dish) => !cuisine || dish.cuisine === cuisine), [dishes, cuisine]);
  const categories = useMemo(() => [...new Set(cuisineDishes.map((dish) => dish.category))], [cuisineDishes]);
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matches = cuisineDishes.filter((dish) => (
      (category === "All" || category === dish.category) &&
      (!query || `${dish.name} ${categoryLabel(dish.category)} ${dish.cuisine || ""} ${dish.description || ""}`.toLowerCase().includes(query))
    ));
    if (category !== "All" || query) return matches;
    const picks = featured.flatMap((name) => matches.find((dish) => dish.name.toLowerCase() === name) || []);
    return [...picks, ...matches.filter((dish) => !picks.includes(dish))];
  }, [category, cuisineDishes, search]);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", (context) => {
      gsap.from("[data-intro]", { opacity: 0, y: 24, duration: .75, ease: "power3.out", stagger: .085, clearProps: "all" });
      gsap.from(".hero-image", { scale: 1.07, duration: 1.5, ease: "power3.out", clearProps: "all" });

      const reveal = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal.unobserve(entry.target);
          context.add(() => gsap.from(entry.target, {
            opacity: .55, y: 22, duration: .64, ease: "power2.out", clearProps: "all",
          }));
        }
      }, { threshold: .16 });
      root.current.querySelectorAll("[data-reveal]").forEach((section) => reveal.observe(section));

      const smooth = new Lenis({ autoRaf: true, lerp: .12, smoothWheel: true });
      function syncNavigation(event) {
        const url = new URL(window.location.href);
        const target = event.target.closest("a");
        if (target && target.hash && target.pathname === url.pathname &&
            target.hash === url.hash && !event.metaKey && !event.ctrlKey) {
          const element = document.getElementById(target.hash.slice(1));
          if (element) smooth.scrollTo(element, { offset: -10 });
        }
      }
      document.addEventListener("click", syncNavigation);
      return () => {
        reveal.disconnect();
        document.removeEventListener("click", syncNavigation);
        smooth.destroy();
      };
    }, root);
    return () => media.revert();
  }, []);

  function chooseCuisine(next) {
    setCuisine(next);
    setCategory("All");
    setLimit(firstPage);
  }

  function chooseCategory(next) {
    setCategory(next);
    setLimit(firstPage);
  }

  return (
    <div className="home-page" ref={root}>
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="hero-visual">
          <img className="hero-image" src={heroImage} alt="A bowl of rice and curry with fresh coriander" fetchpriority="high" />
          <div className="hero-orbit" aria-hidden="true" />
          <Suspense fallback={null}><HeroMotion /></Suspense>
        </div>
        <div className="hero-content">
          <div className="hero-kicker" data-intro><Flame size={17} /> THE HICCUPS KITCHEN</div>
          <h1 id="hero-title" data-intro>Good food.<br /><em>Good mood.</em></h1>
          <p data-intro>From bright, fresh bowls to rich, slow-simmered favorites. Find what you’re craving and make it dinner.</p>
          <div className="hero-actions" data-intro>
            <Link className="primary-action" to="/#explore-menu"><ShoppingBag size={18} /> Explore the menu</Link>
            <Link className="hero-secondary" to="/cuisine">Discover Indian cuisine</Link>
          </div>
        </div>
        <Link className="hero-down" to="/#explore-menu" aria-label="Scroll to the menu"><ArrowDown size={21} /></Link>
        <aside className="hero-caption"><span><ChefHat size={19} /></span><div><strong>From the kitchen</strong><small>Rice &amp; curry</small></div></aside>
      </section>

      <section className="menu-section site-width" id="explore-menu" aria-labelledby="menu-title">
        <div className="menu-head" data-reveal>
          <div><p className="section-kicker"><Utensils size={16} /> THE MENU</p><h2 id="menu-title">What are you <em>craving?</em></h2></div>
          <div className="menu-search">
            <Search size={19} aria-hidden="true" />
            <input ref={searchInput} type="search" aria-label="Search dishes" placeholder="Find a dish" value={search}
              onChange={(event) => { setSearch(event.target.value); setLimit(firstPage); }} />
            {search && <button type="button" aria-label="Clear search" onClick={() => { setSearch(""); searchInput.current?.focus(); }}><X size={17} /></button>}
          </div>
        </div>
        <div className="cuisine-picker" aria-labelledby="cuisine-picker-title">
          <div className="cuisine-picker-heading">
            <h3 id="cuisine-picker-title">Explore by cuisine</h3>
            <button className="cuisine-reset" type="button" aria-pressed={!cuisine} aria-controls="menu-results" onClick={() => chooseCuisine("")}>All cuisines</button>
          </div>
          <div className="cuisine-picker-grid">
            {cuisineFeatures.map(({ name, featured: dish }) => (
              <button className="cuisine-tile" key={name} type="button" aria-label={name} aria-pressed={cuisine === name} aria-controls="menu-results"
                onClick={() => chooseCuisine(cuisine === name ? "" : name)}>
                <DishImage image={dish.image} />
                {cuisine === name && <span className="cuisine-tile-check"><Check size={15} aria-hidden="true" /></span>}
                <span className="cuisine-tile-label"><strong>{name}</strong><small>{dish.name}</small></span>
              </button>
            ))}
          </div>
        </div>
        <div className="menu-categories" aria-label="Filter by category">
          <button type="button" aria-pressed={category === "All"} onClick={() => chooseCategory("All")}><Utensils size={19} /> {cuisine ? "All categories" : "All dishes"}</button>
          {categories.map((name) => {
            const thumbnail = menu_list.find(({ menu_name }) => menu_name === name)?.menu_image;
            return <button type="button" key={name} aria-pressed={category === name} onClick={() => chooseCategory(name)}>
              {thumbnail && <img src={thumbnail} alt="" loading="lazy" />} {categoryLabel(name)}
            </button>;
          })}
        </div>
        {cartError && <p className="notice menu-cart-error" role="alert">{cartError}</p>}
        <div className="menu-results" id="menu-results" aria-busy={menuState.loading}>
          {menuState.loading ? <MenuLoading /> : <>
            {savedOnly && <div className="notice menu-preview">
              <p><strong>Saved menu photos.</strong> {menuState.error ? "The live menu is temporarily unavailable." : "The kitchen hasn’t published a live menu yet."} Ordering is unavailable.</p>
              <button className="text-button" type="button" onClick={fetchMenu}>Retry live menu</button>
            </div>}
            {!filtered.length ? <p role="status">No dishes match those filters.</p> : <>
              <div className="menu-results-heading">
                <h3>{cuisine ? `${cuisine} dishes` : savedOnly ? "Saved dishes" : category === "All" && !search ? "Popular picks" : "Dishes"}</h3>
                <span role="status">{`${filtered.length} ${filtered.length === 1 ? "dish" : "dishes"}`}</span>
              </div>
              <div className="dish-grid">{filtered.slice(0, limit).map((dish) => <FoodItem key={dish._id} dish={dish} canOrder={!savedOnly} />)}</div>
              {filtered.length > limit && <button className="soft-action more-dishes" type="button" onClick={() => setLimit((value) => value + firstPage)}>Show more dishes</button>}
            </>}
          </>}
        </div>
      </section>

      <section className="discovery site-width" aria-label="Explore Hiccups">
        <article className="cuisine-feature" data-reveal>
          <img src={cuisineImage} alt="An Indian thali with rice, vegetables and curries" loading="lazy" />
          <div><p className="section-kicker"><Flame size={16} /> REGIONAL FAVORITES</p><h2>A taste of India.</h2><Link className="primary-action" to="/cuisine">Explore Indian cuisine</Link></div>
        </article>
        <article className="scan-feature" data-reveal>
          <ScanLine size={38} aria-hidden="true" />
          <div><p className="section-kicker"><Sparkles size={16} /> MEAL SCANNER</p><h2>What’s on your plate?</h2><p>Use a photo to get an estimate of the nutrients in your meal.</p><Link className="soft-action" to="/scan">Open meal scanner</Link></div>
        </article>
      </section>

      <BurgerFinale onBrowse={() => { chooseCuisine("American"); setSearch(""); }} />
    </div>
  );
}
