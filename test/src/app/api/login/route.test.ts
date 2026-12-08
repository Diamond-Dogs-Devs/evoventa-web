import { equal, match } from "node:assert/strict";
import { test } from "node:test";
import axios from "axios";
import { NextRequest } from "next/server";
import { DELETE, POST } from "@/app/api/login/route";

async function login(pending: boolean, cookie = "") {
  const original = axios.defaults.adapter;
  axios.defaults.adapter = async (config) => ({
    data: { token: "prueba", user: { id: "1" }, requiresBusinessRegistration: pending },
    status: 200,
    statusText: "OK",
    headers: {},
    config,
  });

  try {
    const response = await POST(new NextRequest("http://localhost/api/login", {
      method: "POST",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({ email: "prueba@example.com", password: "ejemplo" }),
    }));
    equal(response.status, 200);
    const result = await response.json();
    equal(result.requiresBusinessRegistration, pending);
    equal(result.token, pending ? undefined : "prueba");
    return response.headers.getSetCookie();
  } finally {
    axios.defaults.adapter = original;
  }
}

test("[OK] el login pendiente omite la cookie de acceso al panel", async () => {
  const cookies = await login(true);
  equal(cookies.length, 1);
  match(cookies[0], /^requires_business_registration=prueba;.*HttpOnly/);
});

test("[OK] el login pendiente elimina una cookie de acceso previa", async () => {
  const cookies = await login(true, "access_token=previo");
  match(cookies.join(" "), /access_token=;.*Max-Age=0/);
});

test("[OK] el login sin registro pendiente crea la cookie de acceso", async () => {
  const cookies = await login(false);
  match(cookies.join(" "), /access_token=prueba;.*HttpOnly/);
  match(cookies.join(" "), /requires_business_registration=;.*Max-Age=0/);
});

test("[OK] cerrar sesión elimina las dos cookies", async () => {
  const cookies = (await DELETE()).headers.getSetCookie();
  match(cookies.join(" "), /access_token=;.*Max-Age=0/);
  match(cookies.join(" "), /requires_business_registration=;.*Max-Age=0/);
});
