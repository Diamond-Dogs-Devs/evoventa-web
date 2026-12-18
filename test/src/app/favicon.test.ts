import { deepEqual, equal } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("[OK] Next.js usa el icono de Evoventa en las pestañas", () => {
  deepEqual(readFileSync("src/app/favicon.ico"), readFileSync("public/evoventa.ico"));
});

test("[OK] los iconos de instalación tienen las dimensiones declaradas", () => {
  const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
  const apple = { src: "/apple-touch-icon.png", sizes: "180x180" };
  for (const { src, sizes } of [...manifest.icons, apple]) {
    const png = readFileSync(`public${src}`);
    equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes);
  }
});
