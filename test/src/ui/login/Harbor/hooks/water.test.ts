import { equal, ok } from "node:assert/strict";
import { test } from "node:test";
import { columns, createWater, diffractedFraction, reflect, rows, step, vesselAt } from "@/ui/login/Harbor/hooks/water";

test("[OK] la lancha y el crucero se alternan y salen de la bahía", () => {
  equal(vesselAt(0), undefined);
  equal(vesselAt(6)?.name, "boat");
  equal(vesselAt(20), undefined);
  equal(vesselAt(30)?.name, "cruise");
  equal(vesselAt(54)?.x, vesselAt(6)?.x);
});

test("[OK] al duplicar la densidad se reduce a la mitad la respuesta a la misma presión", () => {
  const normal = createWater();
  const dense = createWater(2050);
  for (let i = 0; i < 80; i++) {
    const vessel = vesselAt(5 + i * step);
    normal.advance(vessel);
    dense.advance(vessel);
  }
  const peak = Math.max(...normal.height);
  ok(peak > 0);
  equal(Math.max(...dense.height) * 2, peak);
});

test("[OK] las ondas se propagan tras el paso del casco y se disipan", () => {
  const water = createWater();
  water.advance(vesselAt(30));
  const initial = Math.max(...water.height);
  const still = water.height.map(h => Number(h === 0));
  for (let i = 0; i < 35; i++) water.advance(undefined);
  ok(water.height.some((h, i) => still[i] && Math.abs(h) > 0.0001));
  for (let i = 0; i < 400; i++) water.advance(undefined);
  ok(Math.max(...water.height.map(Math.abs)) < initial);
});

test("[OK] la diferencia de fase redistribuye la luz y modifica el reflejo cerca del barco", () => {
  equal(diffractedFraction(0), 0);
  equal(diffractedFraction(0.17 / 4), 1);
  const city = new Uint8ClampedArray(columns * 2 * 220 * 4).map((_, i) => i % 255);
  const calm = new Uint8ClampedArray(columns * rows * 16);
  const wake = new Uint8ClampedArray(calm.length);
  const water = createWater();
  reflect(calm, city, water.height, 6);
  water.advance(vesselAt(6));
  reflect(wake, city, water.height, 6);
  ok(wake.some((value, i) => value !== calm[i]));
  equal(wake[0], calm[0]);
});
