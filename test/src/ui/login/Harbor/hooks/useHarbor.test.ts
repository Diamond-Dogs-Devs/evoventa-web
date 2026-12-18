import { equal, ok } from "node:assert/strict";
import { test } from "node:test";
import { mountHarbor } from "@/ui/login/Harbor/hooks/useHarbor";

test("[OK] el agua se dibuja al cargar y se pausa en segundo plano o con movimiento reducido", async () => {
  const motion = Object.assign(new EventTarget(), { matches: false });
  let frames = 0;
  let next: FrameRequestCallback | undefined;
  const context = {
    getImageData: () => ({ data: new Uint8ClampedArray(720 * 220 * 4) }),
    createImageData: () => ({ data: new Uint8ClampedArray(720 * 120 * 4) }),
    putImageData: () => frames++,
    drawImage() {}, clearRect() {}, save() {}, clip() {}, restore() {},
  };
  const page = Object.assign(new EventTarget(), {
    hidden: true,
    createElement: () => ({ getContext: () => context }),
  });
  const mocks = {
    document: page,
    window: { matchMedia: () => motion },
    Image: class {
      onload?: () => void;
      set src(_url: string) { this.onload?.(); }
    },
    Path2D: class {},
    requestAnimationFrame: (callback: FrameRequestCallback) => { next = callback; return 1; },
    cancelAnimationFrame: () => { next = undefined; },
  };
  const original = Object.getOwnPropertyDescriptors(globalThis);
  try {
    Object.assign(globalThis, mocks);
    const stop = mountHarbor(context as unknown as CanvasRenderingContext2D);
    await new Promise(resolve => setTimeout(resolve, 0));
    equal(frames, 1);
    ok(!next);
    page.hidden = false;
    page.dispatchEvent(new Event("visibilitychange"));
    const tick = () => next;
    tick()?.(100);
    tick()?.(150);
    equal(frames, 3);
    motion.matches = true;
    motion.dispatchEvent(new Event("change"));
    equal(tick(), undefined);
    stop();
    motion.matches = false;
    motion.dispatchEvent(new Event("change"));
    equal(tick(), undefined);
  } finally {
    for (const key of Object.keys(mocks)) {
      if (original[key]) Object.defineProperty(globalThis, key, original[key]);
      else Reflect.deleteProperty(globalThis, key);
    }
  }
});
