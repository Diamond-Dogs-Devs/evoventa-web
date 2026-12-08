import { deepEqual, equal, match } from "node:assert/strict";
import { test } from "node:test";
import axios, { AxiosError, type AxiosAdapter } from "axios";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/businesses/route";
import { URL_BUSINESS } from "@/shared/urls";

const registrationSession = "requires_business_registration=prueba";
const session = {
  token: "sesion-activa",
  user: { id: "1", email: "prueba@example.com", role: "ADMIN" },
};

function register(data: unknown, cookie = registrationSession) {
  return POST(new NextRequest("http://localhost/api/businesses", {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify(data),
  }));
}

async function withAdapter(adapter: AxiosAdapter, run: () => Promise<void>) {
  const original = axios.defaults.adapter;
  axios.defaults.adapter = adapter;
  try {
    await run();
  } finally {
    axios.defaults.adapter = original;
  }
}

test("[OK] crea la cookie de acceso después de guardar el negocio", async () => {
  await withAdapter(async (config) => {
    equal(config.url, URL_BUSINESS);
    equal(config.method, "post");
    equal(config.headers.get("Authorization"), "Bearer prueba");
    deepEqual(JSON.parse(config.data), {
      name: "Tienda Central",
      address: "Calle 10",
      employeeCount: 4,
    });
    return { data: session, status: 201, statusText: "Created", headers: {}, config };
  }, async () => {
    const response = await register({
      name: "  Tienda Central ",
      address: " Calle 10 ",
      employeeCount: 4,
      extra: "ignorado",
    });

    equal(response.status, 200);
    deepEqual(await response.json(), session);
    const cookies = response.headers.getSetCookie().join(" ");
    match(cookies, /access_token=sesion-activa;.*HttpOnly/);
    match(cookies, /requires_business_registration=;.*Max-Age=0/);
  });
});

test("[OK] acepta el nombre sin dirección ni número de empleados", async () => {
  await withAdapter(async (config) => {
    deepEqual(JSON.parse(config.data), { name: "Tienda Central" });
    return { data: session, status: 201, statusText: "Created", headers: {}, config };
  }, async () => {
    equal((await register({ name: "Tienda Central", address: " ", employeeCount: "" })).status, 200);
  });
});

test("[ERROR] no inicia sesión si el backend no devuelve el nuevo token de acceso", async () => {
  await withAdapter(async (config) => {
    return { data: {}, status: 201, statusText: "Created", headers: {}, config };
  }, async () => {
    const response = await register({ name: "Tienda Central" });
    equal(response.status, 502);
    equal(response.headers.get("set-cookie"), null);
  });
});

test("[ERROR] rechaza peticiones sin sesión o registro pendiente", async () => {
  equal((await register({ name: "Tienda Central" }, "")).status, 401);
  equal((await register({ name: "Tienda Central" }, "access_token=prueba")).status, 403);
});

test("[ERROR] rechaza el nombre vacío y el número de empleados no válido", async () => {
  for (const data of [
    { name: " " },
    { name: 123 },
    { name: "Tienda Central", employeeCount: 0 },
    { name: "Tienda Central", employeeCount: 1.5 },
  ]) {
    equal((await register(data)).status, 400);
  }
});

test("[ERROR] conserva el registro pendiente si el backend falla", async () => {
  for (const [upstreamStatus, expectedStatus] of [[401, 401], [409, 409], [500, 502]]) {
    await withAdapter(async (config) => {
      throw new AxiosError("Error del servicio", undefined, config, undefined, {
        status: upstreamStatus, statusText: "Error", data: {}, headers: {}, config,
      });
    }, async () => {
      const response = await register({ name: "Tienda Central" });
      equal(response.status, expectedStatus);
      equal(response.headers.get("set-cookie"), null);
    });
  }
});
