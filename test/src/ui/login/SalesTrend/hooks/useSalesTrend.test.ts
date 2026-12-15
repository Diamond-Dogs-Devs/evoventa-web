import { equal, ok } from "node:assert/strict";
import { test } from "node:test";
import { animateTrend, createTrend, watchMotion } from "@/ui/login/SalesTrend/hooks/useSalesTrend";

test("[OK] la gráfica gana puntos al crecer y deja espacio para la estrella", () => {
  let previous = 0;
  for (const width of [320, 540, 860, 1280]) {
    const { points } = createTrend(width, 360);
    ok(points.length > previous);
    previous = points.length;
    ok(points.at(-1)!.x <= width - 32);
    ok(points.at(-1)!.y < points.at(-2)!.y);
  }
});

test("[OK] la flecha sale del penúltimo punto y llega al destello final con las ventanas", () => {
  const trend = createTrend(732, 410);
  const frames = new Map<string, Keyframe[]>();
  const target = (name: string) => ({
    animate: (steps: Keyframe[]) => frames.set(name, steps),
  });
  const svg = {
    querySelector: target,
    querySelectorAll: () => trend.points.map((_, i) => target(String(i))),
  } as unknown as SVGSVGElement;
  animateTrend(svg, trend);
  const arrow = frames.get("[data-arrow]")!;
  const windows = frames.get("[data-windows]")!;
  const pulse = frames.get("[data-pulse]")!;
  const last = trend.points.length - 1;
  equal(arrow[2].offset, frames.get(String(last - 1))![1].offset);
  equal(arrow[3].offset, frames.get(String(last))![1].offset);
  equal(arrow[3].offset, pulse[1].offset);
  trend.points.forEach((point, i) => {
    const flash = frames.get(String(i))!;
    equal(flash[1].offset, windows[i + 1].offset);
    equal(windows[i + 1].transform, `translateX(${point.x}px)`);
    ok(flash[4].offset! > flash[1].offset!);
    ok(flash[4].offset! <= 1);
  });
});

test("[OK] al activar movimiento reducido se cancelan las animaciones y se libera el observador", () => {
  let listener: (() => void) | undefined;
  let cancelled = 0;
  const motion = {
    matches: false,
    addEventListener: (_: string, callback: () => void) => { listener = callback; },
    removeEventListener: () => { listener = undefined; },
  };
  const svg = {
    querySelector: () => ({ animate: () => ({ cancel: () => cancelled++ }) }),
    querySelectorAll: () => [],
  };
  const stop = watchMotion(svg as unknown as SVGSVGElement, createTrend(360, 256), motion as unknown as MediaQueryList);
  motion.matches = true;
  listener?.();
  equal(cancelled, 3);
  stop();
  equal(cancelled, 3);
  equal(listener, undefined);
});
