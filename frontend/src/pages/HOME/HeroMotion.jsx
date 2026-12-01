import { useEffect, useRef } from "react";
import {
  AdditiveBlending, BufferGeometry, Color, Float32BufferAttribute, Group, MathUtils,
  PerspectiveCamera, Points, PointsMaterial, Scene, WebGLRenderer,
} from "three";

export default function HeroMotion() {
  const mount = useRef(null);

  useEffect(() => {
    const host = mount.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    let renderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(43, 1, 0.1, 30);
    camera.position.z = 7;
    const orbit = new Group();
    scene.add(orbit);
    const clouds = [];
    for (let layer = 0; layer < 2; layer += 1) {
      const positions = [];
      const colors = [];
      const color = new Color();
      for (let index = 0; index < 58; index += 1) {
        const angle = index * 2.39996;
        const radius = 1.25 + ((index * 7) % 21) * 0.045 + layer * 0.38;
        positions.push(Math.cos(angle) * radius, Math.sin(angle) * radius * .78, Math.sin(index * 13) * .48);
        color.set(index % 4 ? "#f6a34e" : "#ffeac0");
        colors.push(color.r, color.g, color.b);
      }
      const geometry = new BufferGeometry();
      geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
      geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
      const material = new PointsMaterial({ size: layer ? .021 : .035, vertexColors: true, transparent: true,
        opacity: layer ? .68 : .86, blending: AdditiveBlending, depthWrite: false });
      const points = new Points(geometry, material);
      points.rotation.z = layer * .4;
      clouds.push(points);
      orbit.add(points);
    }

    let x = 0;
    let y = 0;
    let frame = 0;
    let visible = false;
    function draw(time) {
      frame = 0;
      orbit.rotation.y = MathUtils.lerp(orbit.rotation.y, x * .28, .045);
      orbit.rotation.x = MathUtils.lerp(orbit.rotation.x, y * -.2, .045);
      clouds[0].rotation.z = time * .00008;
      clouds[1].rotation.z = .4 - time * .000052;
      orbit.scale.setScalar(1 + Math.sin(time * .0008) * .027);
      renderer.render(scene, camera);
      if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(draw);
    }
    function sync() {
      if (frame) cancelAnimationFrame(frame);
      frame = visible && !document.hidden && !motion.matches ? requestAnimationFrame(draw) : 0;
      host.hidden = motion.matches;
    }
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    });
    resize.observe(host);
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    intersection.observe(host);
    function pointer(event) {
      const bounds = host.getBoundingClientRect();
      x = (event.clientX - bounds.left) / bounds.width - .5;
      y = (event.clientY - bounds.top) / bounds.height - .5;
    }
    function reset() { x = 0; y = 0; }
    const surface = host.closest(".home-hero");
    surface.addEventListener("pointermove", pointer);
    surface.addEventListener("pointerleave", reset);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      surface.removeEventListener("pointermove", pointer);
      surface.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      clouds.forEach(({ geometry, material }) => { geometry.dispose(); material.dispose(); });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="hero-motion" ref={mount} aria-hidden="true" />;
}
