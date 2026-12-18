import { useEffect, useRef } from "react";
import { columns, createWater, reflect, step, vesselAt } from "./water";

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

export function useHarbor() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = ref.current?.getContext("2d");
    if (!context) return;
    return mountHarbor(context);
  }, []);

  return ref;
}

export function mountHarbor(context: CanvasRenderingContext2D) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let disposed = false;
  let frame = 0;
  let render: FrameRequestCallback;
  let previous = 0;

  function restart() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (render && !document.hidden && !motion.matches) frame = requestAnimationFrame(render);
  }

  async function prepare(ctx: CanvasRenderingContext2D) {
    const [skyline, boat, cruise] = await Promise.all([
      loadImage("/business-skyline.svg?v=3"), loadImage("/boat.svg"), loadImage("/cruise.svg"),
    ]);
    if (disposed) return;
    const sprites = { boat, cruise };
    const surface = document.createElement("canvas");
    surface.width = columns * 2;
    surface.height = 220;
    const buffer = surface.getContext("2d");
    if (!buffer) return;
    buffer.drawImage(skyline, 0, 160, 1440, 220, 0, 0, surface.width, 220);
    const city = buffer.getImageData(0, 0, surface.width, 220).data;
    const reflection = buffer.createImageData(surface.width, 120);
    const shore = new Path2D("M0 0H1440V102L1320 142 1060 200H326L205 158 125 150 0 114Z");
    const water = createWater();
    let seconds = 0;

    render = (now) => {
      frame = requestAnimationFrame(render);
      if (previous && now - previous < step * 1000) return;
      const steps = previous ? Math.min(3, Math.floor((now - previous) / (step * 1000))) : 0;
      previous = now - ((now - previous) % (step * 1000));
      for (let n = 0; n < steps; n++) {
        seconds += step;
        water.advance(vesselAt(seconds));
      }

      draw();
    };

    const draw = () => {
      reflect(reflection.data, city, water.height, seconds);
      buffer.putImageData(reflection, 0, 0);
      ctx.clearRect(0, 0, 1440, 200);
      ctx.save();
      ctx.clip(shore);
      ctx.drawImage(surface, 0, 0, surface.width, 120, 0, 80, 1440, 120);
      const vessel = vesselAt(seconds);
      if (vessel) {
        const sprite = sprites[vessel.name];
        const bob = Math.sin(seconds * 2.6);
        ctx.drawImage(sprite, vessel.x - sprite.width / 2, 80 + vessel.y - sprite.height + bob);
      }
      ctx.restore();
    };
    draw();
    restart();
  }

  // Si el navegador no puede leer el SVG, queda visible la bahía estática.
  prepare(context).catch((error) => {
    cancelAnimationFrame(frame);
    console.warn("No se pudo dibujar el agua", error);
  });
  motion.addEventListener("change", restart);
  document.addEventListener("visibilitychange", restart);
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    motion.removeEventListener("change", restart);
    document.removeEventListener("visibilitychange", restart);
  };
}
