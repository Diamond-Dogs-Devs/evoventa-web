import { deepEqual, equal, ok } from "node:assert/strict";
import { test } from "node:test";
import axios, { AxiosError, type AxiosAdapter } from "axios";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useBusinessService } from "@/ui/business/hooks/useBusinessService";

async function submitRegistration(adapter: AxiosAdapter) {
  const originalAdapter = axios.defaults.adapter;
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");
  const storageDescriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const storage: Record<string, string> = {};
  const destinations: string[] = [];
  const statuses: unknown[] = [];
  const submitting: boolean[] = [];
  let submit: ReturnType<typeof useBusinessService>["completeRegistration"] | undefined;

  function CaptureRegistration() {
    submit = useBusinessService().completeRegistration;
    return null;
  }

  try {
    axios.defaults.adapter = adapter;
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: { location: { replace: (url: string) => destinations.push(url) } },
    });
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: { setItem: (key: string, value: string) => { storage[key] = value; } },
    });
    renderToStaticMarkup(createElement(CaptureRegistration));
    ok(submit);

    await submit({ name: "  Tienda Central ", address: "", employeeCount: 5 }, {
      setStatus: (status) => statuses.push(status),
      setSubmitting: (value) => submitting.push(value),
    });

    return { destinations, statuses, submitting, storage };
  } finally {
    axios.defaults.adapter = originalAdapter;
    if (windowDescriptor) {
      Object.defineProperty(globalThis, "window", windowDescriptor);
    } else {
      Reflect.deleteProperty(globalThis, "window");
    }
    if (storageDescriptor) {
      Object.defineProperty(globalThis, "localStorage", storageDescriptor);
    } else {
      Reflect.deleteProperty(globalThis, "localStorage");
    }
  }
}

test("[OK] el formulario envía los datos y regresa al inicio al confirmar el alta", async () => {
  const user = { id: "1", email: "prueba@example.com", role: "ADMIN" };
  const result = await submitRegistration(async (config) => {
    equal(config.url, "/api/businesses");
    deepEqual(JSON.parse(config.data), { name: "Tienda Central", employeeCount: 5 });
    return { data: { user, token: "sesion-activa" }, status: 200, statusText: "OK", headers: {}, config };
  });

  deepEqual(result, {
    destinations: ["/"],
    statuses: [undefined],
    submitting: [false],
    storage: { token: "sesion-activa", user: JSON.stringify(user) },
  });
});

test("[ERROR] el formulario conserva la pantalla y habilita el reintento al fallar", async () => {
  const cases = [
    [401, "Tu sesión ha expirado. Vuelve a iniciar sesión."],
    [403, "Esta sesión no tiene un registro de negocio pendiente."],
    [409, "Ya existe un negocio registrado para esta cuenta."],
    [502, "No se pudo guardar el negocio. Inténtalo de nuevo."],
  ] as const;

  for (const [status, message] of cases) {
    const result = await submitRegistration(async (config) => {
      throw new AxiosError("Error del servicio", undefined, config, undefined, {
        status, statusText: "Error", data: {}, headers: {}, config,
      });
    });

    deepEqual(result, { destinations: [], statuses: [undefined, message], submitting: [false], storage: {} });
  }
});
