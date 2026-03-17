import { useState, useEffect } from 'react'
import ExploreMenu from '../../components/ExploreMenu/ExploreMenu'
import Header from '../../components/Header/Header'
import './HOME.css'
import FoodDisplay from '../../components/FoodDisplay/FoodDisplay'
import AppDownload from '../../components/AppDownload/AppDownload'
import { registerScrollAnimations } from '../../gsap/scrollAnimations'

const Home = () => {
  const [category, setCategory] = useState("All");

  useEffect(() => {
    let cleanup;
    const id = requestAnimationFrame(() => {
      cleanup = registerScrollAnimations();
    });
    return () => {
      cancelAnimationFrame(id);
      if (typeof cleanup === 'function') cleanup();
    };
  }, []);

  return (
    <div>
      <Header />
      <ExploreMenu category={category} setCategory={setCategory}/>
      <FoodDisplay category={category}/>
      <AppDownload/>
    </div>
  )
}

export default Home
