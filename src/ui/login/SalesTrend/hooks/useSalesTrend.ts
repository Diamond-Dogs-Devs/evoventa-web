import { useEffect, useRef, useState } from "react";

export function createTrend(width: number, height: number) {
  const count = Math.max(6, Math.round(width / 74));
  const end = width - 32;
  let length = 0;
  let x = -12;
  let y = height * 0.59;
  const points = Array.from({ length: count }, (_, index) => {
    const fraction = (index + 1) / count;
    const nextX = end * fraction;
    const nextY = height * (index === count - 1
      ? 0.13
      : 0.58 - fraction * 0.36 + (index % 2 ? 0.038 : -0.038));
    const angle = Math.atan2(nextY - y, nextX - x) * 180 / Math.PI;
    length += Math.hypot(nextX - x, nextY - y);
    x = nextX;
    y = nextY;
    return { x, y, length, angle };
  });
  const path = `M-12 ${height * 0.59} ` + points.map(p => `L${p.x} ${p.y}`).join(" ");
  return { points, path, length, height };
}

export function useSalesTrend() {
  const ref = useRef<SVGSVGElement>(null);
  const [trend, setTrend] = useState<ReturnType<typeof createTrend>>();

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      if (width && height) setTrend(createTrend(width, height));
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || !trend) return;
    return watchMotion(svg, trend, window.matchMedia("(prefers-reduced-motion: reduce)"));
  }, [trend]);

  return { ref, trend };
}

export function watchMotion(svg: SVGSVGElement, trend: ReturnType<typeof createTrend>, motion: MediaQueryList) {
  const animations: Animation[] = [];
  const stop = () => animations.splice(0).forEach(animation => animation.cancel());
  const play = () => {
    stop();
    if (motion.matches) return;

    animations.push(...animateTrend(svg, trend));
  };
  play();
  motion.addEventListener("change", play);
  return () => {
    stop();
    motion.removeEventListener("change", play);
  };
}

export function animateTrend(svg: SVGSVGElement, trend: ReturnType<typeof createTrend>) {
  const { points, length } = trend;
  const animations: Animation[] = [];
  // El frente del trazo recorre la curva a velocidad constante.
  const travel = 7000;
  const duration = travel + 900;
  const time = (distance: number) => Math.min(1, distance / length * travel / duration);
  const animate = (element: Element, frames: Keyframe[]) => {
    animations.push(element.animate(frames, { duration, iterations: Infinity }));
  };
  const pulse = svg.querySelector("[data-pulse]")!;
  const arrow = svg.querySelector("[data-arrow]")!;
  const windows = svg.querySelector("[data-windows]")!;
  const before = points[points.length - 2];
  const last = points[points.length - 1];
  const arrival = time(length);
  animate(pulse, [
    { strokeDashoffset: "32px", opacity: 1 },
    { strokeDashoffset: `${32 - length}px`, opacity: 1, offset: arrival },
    { strokeDashoffset: `${-length}px`, opacity: 0, offset: time(length + 32) },
    { opacity: 0 },
  ]);
  const from = `translate(${before.x}px, ${before.y}px) rotate(${last.angle}deg)`;
  const to = `translate(${last.x}px, ${last.y}px) rotate(${last.angle}deg)`;
  animate(arrow, [
    { transform: from, opacity: 0 },
    { transform: from, opacity: 0, offset: time(before.length) },
    { transform: from, opacity: 1, offset: time(before.length) },
    { transform: to, opacity: 1, offset: arrival },
    { transform: to, opacity: 0, offset: arrival + 0.025 },
    { transform: to, opacity: 0 },
  ]);
  animate(windows, [
    { transform: "translateX(-12px)" },
    ...points.map(p => ({ transform: `translateX(${p.x}px)`, offset: time(p.length) })),
    { transform: `translateX(${last.x + 180}px)` },
  ]);
  svg.querySelectorAll("[data-flash]").forEach((flash, index) => {
    const start = time(points[index].length);
    const end = index === points.length - 1 ? 0.99 : time(points[index].length + 32);
    animate(flash, [
      { opacity: 0 }, { opacity: 0, offset: start },
      { opacity: 1, offset: start + (end - start) * 0.18 },
      { opacity: 1, offset: start + (end - start) * 0.68 },
      { opacity: 0, offset: end }, { opacity: 0 },
    ]);
  });
  return animations;
}
