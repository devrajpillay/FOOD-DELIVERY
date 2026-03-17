/**
 * GSAP ScrollTrigger scroll animations
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_DURATION = 0.85;
const DEFAULT_EASE = 'power2.out';
const Y_OFFSET = 56;
const BLUR_PX = 12;
const SCALE_START = 0.97;

/** @returns {() => void} cleanup function */
export function registerScrollAnimations() {
  const triggers = [];
  const animatedElements = [];

  // Header
  const header = document.querySelector('.header');
  const headerContents = document.querySelector('.header-contents');
  if (header && headerContents) {
    animatedElements.push(headerContents);
    gsap.set(headerContents, { opacity: 0, y: Y_OFFSET, filter: `blur(${BLUR_PX}px)` });
    const pinDuration = 380;
    const headerTl = gsap.timeline({
      scrollTrigger: {
        trigger: header,
        start: 'top top',
        end: `+=${pinDuration}`,
        pin: true,
        pinSpacing: true,
        scrub: 1.2,
      },
    });
    headerTl.to(headerContents, {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      ease: DEFAULT_EASE,
    });
    if (headerTl.scrollTrigger) triggers.push(headerTl.scrollTrigger);
  }

  // Explore menu
  const exploreMenu = document.querySelector('.explore-menu');
  if (exploreMenu) {
    animatedElements.push(exploreMenu);
    gsap.set(exploreMenu, { opacity: 0, y: Y_OFFSET, scale: SCALE_START, filter: `blur(${BLUR_PX}px)` });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: exploreMenu,
        start: 'top 88%',
        end: 'top 45%',
        scrub: 1.2,
      },
    });
    tl.to(exploreMenu, {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: 'blur(0px)',
      duration: DEFAULT_DURATION,
      ease: DEFAULT_EASE,
    });
    if (tl.scrollTrigger) triggers.push(tl.scrollTrigger);
  }

  // Food display
  const foodDisplay = document.querySelector('.food-display');
  if (foodDisplay) {
    animatedElements.push(foodDisplay);
    gsap.set(foodDisplay, { opacity: 0, y: Y_OFFSET * 0.8, scale: SCALE_START });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: foodDisplay,
        start: 'top 88%',
        end: 'top 50%',
        scrub: 1.2,
      },
    });
    tl.to(foodDisplay, {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: DEFAULT_DURATION,
      ease: DEFAULT_EASE,
    });
    if (tl.scrollTrigger) triggers.push(tl.scrollTrigger);
  }

  // App download
  const appDownload = document.querySelector('.app-download');
  if (appDownload) {
    animatedElements.push(appDownload);
    gsap.set(appDownload, { opacity: 0, y: Y_OFFSET, filter: `blur(${BLUR_PX}px)` });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: appDownload,
        start: 'top 88%',
        end: 'top 48%',
        scrub: 1.2,
      },
    });
    tl.to(appDownload, {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      duration: DEFAULT_DURATION,
      ease: DEFAULT_EASE,
    });
    if (tl.scrollTrigger) triggers.push(tl.scrollTrigger);
  }

  // Footer
  const footer = document.querySelector('.footer');
  if (footer) {
    animatedElements.push(footer);
    gsap.set(footer, { opacity: 0, y: Y_OFFSET * 0.6 });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: footer,
        start: 'top 92%',
        end: 'top 55%',
        scrub: 1.2,
      },
    });
    tl.to(footer, {
      opacity: 1,
      y: 0,
      duration: DEFAULT_DURATION,
      ease: DEFAULT_EASE,
    });
    if (tl.scrollTrigger) triggers.push(tl.scrollTrigger);
  }

  return function cleanup() {
    triggers.forEach((t) => t.kill());
    if (animatedElements.length) {
      gsap.set(animatedElements, { clearProps: 'opacity,transform,filter,y,scale' });
    }
  };
}
