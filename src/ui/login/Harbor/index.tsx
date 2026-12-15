"use client";

import { useHarbor } from "./hooks/useHarbor";

export function Harbor() {
  const ref = useHarbor();

  return (
    <canvas
      ref={ref}
      width={1440}
      height={200}
      className="absolute bottom-0 left-0 h-[40%] w-[190%] md:w-full"
    />
  );
}
