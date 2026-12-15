import { equal, match } from "node:assert/strict";
import { test } from "node:test";
import axios, { AxiosError, type AxiosAdapter } from "axios";
import { NextRequest } from "next/server";
import { GET, POST } from "@/app/api/session/route";

const accessCookie = "access_token=active-token";
const registrationCookie = "requires_business_registration=pending-token";

function request(cookie = "") {
  return new NextRequest("http://localhost/api/session", { headers: { cookie } });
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

function rejectWithStatus(status: number): AxiosAdapter {
  return async (config) => {
    throw new AxiosError("Error de verificación", undefined, config, undefined, {
      status,
      statusText: "Error",
      headers: {},
      data: {},
      config,
    });
  };
}

function assertExpired(response: Response) {
  const cookies = response.headers.getSetCookie().join(" ");
  match(cookies, /access_token=;.*Max-Age=0/);
  match(cookies, /requires_business_registration=;.*Max-Age=0/);
}

test("[OK] valida las sesiones con su endpoint y evita cachear el resultado", async () => {
  const calls: Array<[string | undefined, unknown]> = [];
  await withAdapter(async (config) => {
    calls.push([config.url, config.headers.get("Authorization")]);
    return { data: {}, status: 200, statusText: "OK", headers: {}, config };
  }, async () => {
    for (const cookie of [accessCookie, registrationCookie]) {
      const response = await POST(request(cookie));
      equal(response.status, 204);
      equal(response.headers.get("cache-control"), "no-store");
      equal(response.headers.get("set-cookie"), null);
    }

    match(calls[0][0] ?? "", /\/auth\/verifyToken$/);
    equal(calls[0][1], "Bearer active-token");
    match(calls[1][0] ?? "", /\/auth\/verifyBusinessRegistration$/);
    equal(calls[1][1], "Bearer pending-token");
  });
});

test("[ERROR] una sesión vencida elimina ambas cookies al comprobarla y al recargar", async () => {
  await withAdapter(rejectWithStatus(401), async () => {
    const checked = await POST(request(accessCookie));
    equal(checked.status, 401);
    assertExpired(checked);

    const reloaded = await GET(request(registrationCookie));
    equal(reloaded.status, 307);
    equal(reloaded.headers.get("location"), "http://localhost/");
    equal(reloaded.headers.get("cache-control"), "no-store");
    assertExpired(reloaded);
  });
});

test("[ERROR] devuelve 401 cuando el navegador ya eliminó la cookie por expiración", async () => {
  const response = await POST(request());
  equal(response.status, 401);
  equal(response.headers.get("set-cookie"), null);
});

test("[ERROR] una respuesta temporal del backend conserva la sesión", async () => {
  for (const status of [403, 500]) {
    await withAdapter(rejectWithStatus(status), async () => {
      const response = await POST(request(accessCookie));
      equal(response.status, 503);
      equal(response.headers.get("set-cookie"), null);
    });
  }
});

test("[OK] una recarga no elimina una sesión que volvió a ser válida", async () => {
  await withAdapter(async (config) => ({
    data: {},
    status: 200,
    statusText: "OK",
    headers: {},
    config,
  }), async () => {
    const response = await GET(request(accessCookie));
    equal(response.status, 307);
    equal(response.headers.get("location"), "http://localhost/");
    equal(response.headers.get("set-cookie"), null);
  });
});
