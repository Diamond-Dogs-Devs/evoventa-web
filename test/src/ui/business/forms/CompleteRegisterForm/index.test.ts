import { match } from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CompleteRegisterForm } from "@/ui/business/forms/CompleteRegisterForm";

test("[OK] muestra el nombre, la dirección, el número de empleados y el botón de guardado", () => {
  const markup = renderToStaticMarkup(createElement(CompleteRegisterForm));

  match(markup, /<label for="name"[^>]*>Nombre del negocio/);
  match(markup, /<label for="address"[^>]*>Dirección/);
  match(markup, /<label for="employeeCount"[^>]*>Número de empleados/);
  match(markup, /<input\b(?=[^>]*id="employeeCount")[^>]*type="number"/);
  match(markup, /Guardar y continuar/);
});
