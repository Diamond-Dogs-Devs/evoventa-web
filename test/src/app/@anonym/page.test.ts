import { match } from "node:assert/strict";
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
  match(markup, /Inteligencía financiera al alcance de un clic/);
});

test("[OK] el panel, los campos y el botón usan la paleta del tema", () => {
  match(markup, /<main\b[^>]*\bbg-background-primaryAlt\b/);
  match(markup, /\bfrom-background-secondary to-primary-600\b/);
  match(markup, /<input\b(?=[^>]*\bid="email-login")[^>]*\bfocus-visible:border-button-primary\b/);
  match(markup, /<input\b(?=[^>]*\bid="password-login")[^>]*\bfocus-visible:border-button-primary\b/);
  match(markup, /<button\b(?=[^>]*\btype="submit")[^>]*\bbg-button-primary\b/);
});
