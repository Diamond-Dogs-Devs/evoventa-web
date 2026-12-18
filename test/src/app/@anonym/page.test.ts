import { equal, match, ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LoginScreen from "@/ui/login/LoginScreen";
import { AuthContext } from "@/shared/auth/context/auth.context";

const markup = renderToStaticMarkup(
  createElement(
    AuthContext.Provider,
    {
      value: {
        user: null,
        isLoading: false,
        login: async () => {},
        logout: () => {},
      },
    },
    createElement(LoginScreen)
  )
);

test("[OK] el login muestra el texto del panel financiero", () => {
  match(markup, /Inteligencia financiera al alcance de un clic/);
});

test("[OK] el panel, los campos y el botón usan la paleta del tema", () => {
  match(markup, /<main\b[^>]*\bfrom-primary-600\b/);
  match(markup, /\bvia-background-secondary to-primary-600\b/);
  match(markup, /<input\b(?=[^>]*\bid="email-login")[^>]*\bfocus-visible:border-button-primary\b/);
  match(markup, /<input\b(?=[^>]*\bid="password-login")[^>]*\bfocus-visible:border-button-primary\b/);
  match(markup, /<button\b(?=[^>]*\btype="submit")[^>]*\bbg-button-primary\b/);
});

test("[OK] el paisaje animado es decorativo y deja libre el formulario", () => {
  match(markup, /<div aria-hidden="true" class="pointer-events-none [^"]*business-skyline\.svg/);
  match(markup, /<section aria-labelledby="login-title"[^>]*>.*<form id="form-login"/);
});

test("[OK] el paisaje incluye las ventanas, los barcos y el logo de Evoventa", () => {
  const svg = readFileSync("public/business-skyline.svg", "utf8");
  match(svg, /id="water"/);
  match(markup, /<canvas width="1440" height="200"/);
  match(markup, /href="\/business-windows.svg"/);
  match(markup, /src="\/evoventa.svg"/);
});

test("[OK] la luna regula el brillo de una capa independiente sin apagar el halo", () => {
  match(markup, /<span aria-hidden="true"[^>]*opacity-50[^>]*motion-safe:animate-\[moonlight_4\.8s_ease-in-out_infinite_alternate\]/);
  const css = readFileSync("src/app/globals.css", "utf8");
  match(css, /@keyframes moonlight\s*\{\s*from\s*\{\s*opacity: 0\.5;\s*\}\s*to\s*\{\s*opacity: 1;/);
});

test("[OK] las estrellas tienen ritmos independientes incluso sin random en CSS", () => {
  const svg = readFileSync("public/business-skyline.svg", "utf8");
  const periods = [...svg.matchAll(/class="star"[^>]*--period:([\d.]+)s/g)].map(([, period]) => period);
  ok(periods.length > 1);
  equal(new Set(periods).size, periods.length);
});

test("[OK] el cometa cruza hacia la izquierda con cola y se oculta al reducir movimiento", () => {
  match(markup, /<svg aria-hidden="true"[^>]*left-full[^>]*hidden[^>]*motion-safe:block[^>]*motion-safe:animate-\[comet_/);
  match(markup, /fill="url\(#comet-tail\)"/);
  match(readFileSync("src/app/globals.css", "utf8"), /@keyframes comet[^@]*translate\(-100vw, 0\) translateX\(-100%\)/);
});

test("[OK] las nubes cruzan el cielo a tres velocidades y se repiten sin saltos", () => {
  const svg = readFileSync("public/business-skyline.svg", "utf8");
  const layers = [...svg.matchAll(/class="clouds" style="--period:(\d+)s"[^>]*>\s*<g id="([^"]+)"/g)];
  equal(layers.length, 3);
  equal(new Set(layers.map(([, period]) => period)).size, 3);
  const width = svg.match(/viewBox="0 0 (\d+) /)?.[1];
  ok(svg.includes(`translateX(${width}px)`));
  for (const [, , id] of layers) {
    ok(svg.includes(`<use href="#${id}" x="-${width}"/>`));
  }
  match(svg, /@media \(prefers-reduced-motion: no-preference\)[\s\S]*\.clouds \{ animation: drift var\(--period\) linear infinite/);
});
