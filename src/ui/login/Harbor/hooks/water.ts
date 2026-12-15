// La bahía ocupa 1440 × 120 unidades. La perspectiva comprime el eje vertical.
export const columns = 360;
export const rows = 60;
export const step = 1 / 30;
const gravity = 9.81;
const depth = 2;
const spacing = 0.5; // metros por celda
const courantSquared = gravity * depth * (step / spacing) ** 2;

const vessels = [
  { name: "boat", start: 1.44, duration: 15.84, from: -110, to: 1560, y: 49, radius: 2, pressure: 1100 },
  { name: "cruise", start: 21.12, duration: 24.96, from: -190, to: 1640, y: 36, radius: 4, pressure: 2300 },
] as const;

export function vesselAt(seconds: number) {
  for (const vessel of vessels) {
    const fraction = (seconds % 48 - vessel.start) / vessel.duration;
    if (fraction >= 0 && fraction < 1) {
      return { ...vessel, x: vessel.from + fraction * (vessel.to - vessel.from) };
    }
  }
}

export function createWater(density = 1025) {
  const height = new Float32Array(columns * rows);
  const velocity = new Float32Array(height.length);
  const head = new Float32Array(height.length);
  let elapsed = 0;

  function advance(vessel: ReturnType<typeof vesselAt>) {
    // Aguas someras lineales: η_tt = gh ∇²(η + p/(ρg)). Presión en Pa, densidad en kg/m³.
    elapsed += step;
    head.set(height);
    if (vessel) {
      const x = vessel.x / 4;
      const y = vessel.y / 2;
      const r = vessel.radius;
      // La oscilación de la popa genera trenes de ondas detrás del casco.
      const stern = 0.55 * Math.sin(elapsed * 8) + 0.24 * Math.sin(elapsed * 13);
      for (let j = Math.ceil(y - 3 * r); j <= y + 3 * r; j++) {
        for (let i = Math.max(1, Math.ceil(x - 5 * r)); i < Math.min(columns - 1, x + 5 * r); i++) {
          const dx = (i - x) / r;
          const dy = (j - y) / r;
          const hull = Math.exp(-((dx / 1.7) ** 2 + dy * dy));
          const propeller = Math.exp(-((dx + 2.3) ** 2 + dy * dy) * 2);
          head[j * columns + i] += vessel.pressure * (hull + stern * propeller) / (density * gravity);
        }
      }
    }

    for (let j = 1; j < rows - 1; j++) {
      // Disipación adicional en las orillas para evitar rebotes artificiales.
      const damping = Math.min(0.978, 0.78 + 0.025 * Math.min(j, rows - 1 - j));
      for (let i = j * columns + 1; i < (j + 1) * columns - 1; i++) {
        const laplacian = head[i - 1] + head[i + 1] + head[i - columns] + head[i + columns] - 4 * head[i];
        velocity[i] = damping * (velocity[i] + courantSquared * laplacian);
        height[i] += velocity[i];
      }
    }
  }

  return { height, advance };
}

// Dos muestras de fase. El orden central recibe |(1 + exp(i Δφ))/2|².
// La longitud de onda efectiva está escalada para que la difracción sea visible.
export function diffractedFraction(deltaHeight: number) {
  const phase = 4 * Math.PI * deltaHeight / 0.17;
  return (1 - Math.cos(phase)) / 2;
}

export function reflect(
  pixels: Uint8ClampedArray,
  city: Uint8ClampedArray,
  height: Float32Array,
  seconds: number
) {
  const width = columns * 2;
  for (let y = 0; y < 120; y++) {
    const depthRatio = y / 120;
    const row = Math.max(1, Math.min(rows - 2, y >> 1)) * columns;
    const swell = 3 * Math.sin(y * 0.69 + seconds * 1.6) + 2 * Math.sin(y * 1.7 - seconds);
    for (let x = 0; x < width; x++) {
      const i = row + Math.max(1, Math.min(columns - 2, x >> 1));
      const dx = height[i + 1] - height[i - 1];
      const dy = height[i + columns] - height[i - columns];
      const chop = Math.sin(x * 0.08 + y * 2.7 + seconds * 1.5);
      const u = Math.max(4, Math.min(width - 5, Math.round(x + swell + chop * 2 + dx * 170)));
      const v = Math.max(0, Math.min(219, Math.round(y * 1.26 + swell + chop * 3 + dy * 240)));
      const source = ((219 - v) * width + u) * 4;
      const target = (y * width + x) * 4;
      const spread = diffractedFraction(dy);
      const glint = Math.min(1, Math.abs(dy * 14 + dx * 3)) * (0.8 + chop * 0.32);
      const light = (1 - depthRatio * 0.75) * (0.62 + chop * 0.18);
      for (let c = 0; c < 3; c++) {
        const k = source + c;
        const side = (city[k - 16] + city[k + 16]) / 2;
        const reflected = city[k] * (1 - spread) + side * spread;
        const blue = (c === 0 ? 19 : c === 1 ? 35 : 87) * (1 - depthRatio * 0.6);
        pixels[target + c] = blue + light * (reflected + Math.max(0, reflected - 105) * 1.25) + glint * (c === 0 ? 94 : 170);
      }
      pixels[target + 3] = 255;
    }
  }
}
