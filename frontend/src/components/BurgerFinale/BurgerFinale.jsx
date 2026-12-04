import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { RotateCcw, ShoppingBag } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import topBun from "./media/top-bun.webp";
import pickles from "./media/pickles.webp";
import cheese from "./media/cheese.webp";
import patty from "./media/patty.webp";
import lettuce from "./media/lettuce.webp";
import bottomBun from "./media/bottom-bun.webp";
import "./BurgerFinale.css";

gsap.registerPlugin(ScrollTrigger);

const layers = [
  { image: topBun, width: 57, top: 38, x: -.05, y: -.20, turn: -12 },
  { image: pickles, width: 51, top: 49, x: .19, y: -.105, turn: 13 },
  { image: cheese, width: 59, top: 53, x: -.16, y: -.02, turn: -10 },
  { image: patty, width: 62, top: 58, x: .14, y: .045, turn: 10 },
  { image: lettuce, width: 62, top: 64, x: -.13, y: .105, turn: -9 },
  { image: bottomBun, width: 56, top: 70, x: .035, y: .16, turn: 7 },
];

const sparks = Array.from({ length: 18 }, (_, index) => {
  const angle = (index / 18) * Math.PI * 2;
  const distance = .23 + (index % 5) * .047;
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance * .92,
    angle: index * 27,
    size: 4 + index % 5,
    color: ["#ffb46e", "#f9db9c", "#b6cc84"][index % 3],
  };
});

export default function BurgerFinale({ onBrowse }) {
  const section = useRef(null);
  const art = useRef(null);
  const replay = useRef(null);

  useEffect(() => {
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const stage = art.current;
      const select = gsap.utils.selector(stage);
      const stack = select(".burger-stack");
      const ingredients = select("[data-burger-ingredient]");
      const particles = select("[data-burger-particle]");
      const ripple = select(".burger-ripple");
      let replaying = false;

      const sequence = gsap.timeline({ paused: true });
      sequence
        .to(stack, { scaleX: 1.05, scaleY: .91, duration: .18, ease: "power2.in" }, 0)
        .to(stack, { scaleX: 1, scaleY: 1, duration: .35, ease: "back.out(1.5)" }, .18)
        .to(ingredients, {
          x: (index) => layers[index].x * stage.clientWidth,
          y: (index) => layers[index].y * stage.clientHeight,
          rotation: (index) => layers[index].turn,
          rotationY: (index) => layers[index].turn * .75,
          duration: .47, stagger: .018, ease: "power3.out",
        }, .18)
        .fromTo(particles, { x: 0, y: 0, scale: .25, opacity: 0 }, {
          x: (index) => sparks[index].x * stage.clientWidth,
          y: (index) => sparks[index].y * stage.clientHeight,
          scale: 1, opacity: .95, duration: .35, ease: "power3.out",
        }, .17)
        .to(particles, { scale: .2, opacity: 0, duration: .28, ease: "power2.in" }, .42)
        .fromTo(ripple, { scale: .42, opacity: 0 }, { scale: .8, opacity: .6, duration: .13 }, .14)
        .to(ripple, { scale: 1.5, opacity: 0, duration: .44, ease: "power2.out" }, .27)
        .to(ingredients, {
          x: 0, y: 0, rotation: 0, rotationY: 0, duration: .48,
          stagger: { each: .018, from: "end" }, ease: "back.out(1.45)",
        }, .79);

      // Share one sequence between the scroll position and the optional replay button.
      const trigger = ScrollTrigger.create({
        trigger: section.current,
        start: "top 82%",
        end: "clamp(center 36%)",
        onUpdate: ({ progress }) => {
          if (!replaying) sequence.progress(progress, true);
        },
        onRefresh: ({ progress }) => {
          const current = replaying ? sequence.progress() : progress;
          sequence.invalidate().progress(current, true);
        },
      });
      sequence.eventCallback("onComplete", () => {
        if (replaying) {
          replaying = false;
          sequence.pause();
        }
      });
      sequence.progress(trigger.progress, true);
      const pageSize = new ResizeObserver(() => ScrollTrigger.refresh(true));
      pageSize.observe(section.current.parentElement);
      replay.current = () => { replaying = true; sequence.restart(); };

      return () => {
        replay.current = null;
        pageSize.disconnect();
        trigger.kill();
      };
    });

    return () => media.revert();
  }, []);

  return (
    <section className="burger-finale site-width" id="burger-finale" aria-labelledby="burger-title" ref={section}>
      <div className="burger-finale-card">
        <div className="burger-copy">
          <h2 id="burger-title">Classic<br /><em>Smash Burger.</em></h2>
          <p>Smashed beef, melted American cheese and dill pickles on a toasted brioche bun.</p>
          <div className="burger-actions">
            <Link className="primary-action" to="/#explore-menu" onClick={onBrowse}>
              <ShoppingBag size={18} aria-hidden="true" /> Browse American dishes
            </Link>
            <button className="burger-replay" type="button" onClick={() => replay.current?.()} aria-label="Replay burger animation">
              <RotateCcw size={17} aria-hidden="true" /> Replay
            </button>
          </div>
        </div>

        <div className="burger-stage" aria-hidden="true">
          <div className="burger-art" ref={art}>
            <div className="burger-glow" />
            <div className="burger-ring" />
            <div className="burger-ripple" />
            <div className="burger-stack">
              {layers.map(({ image, width, top }, index) => (
                <div className="burger-layer" key={image} style={{ width: `${width}%`, top: `${top}%`, zIndex: layers.length - index }}>
                  <img src={image} data-burger-ingredient alt="" loading="lazy" decoding="async" />
                </div>
              ))}
            </div>
            {sparks.map(({ angle, size, color }) => (
              <span className="burger-spark" data-burger-particle key={angle}
                style={{ "--spark-angle": `${angle}deg`, "--spark-size": `${size}px`, "--spark-color": color }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
