import { deepEqual, equal } from "node:assert/strict";
import { test } from "node:test";
import axios, { type AxiosAdapter } from "axios";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/asistant/capture/route";

const draft = { clientName: null, items: [{ description: "Bolsa de hielo", quantity: 2 }], questions: [] };

function request(note: string, images: File[] = [], cookie = "access_token=prueba") {
  const form = new FormData();
  form.set("note", note);
  images.forEach((image) => form.append("images", image));
  return new NextRequest("http://localhost/api/asistant/capture", {
    method: "POST",
    headers: { cookie },
    body: form,
  });
}

async function withActiveSession(run: () => Promise<void>) {
  const originalAdapter = axios.defaults.adapter;
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.OPENAI_API_KEY;
  const originalModel = process.env.OPENAI_MODEL;
  axios.defaults.adapter = (async (config) => ({ data: {}, status: 200, statusText: "OK", headers: {}, config })) satisfies AxiosAdapter;
  globalThis.fetch = async () => Response.json({ output: [{ content: [{ type: "output_text", text: JSON.stringify(draft) }] }] });
  process.env.OPENAI_API_KEY = "clave-de-prueba";
  process.env.OPENAI_MODEL = "modelo-de-prueba";
  try {
    await run();
  } finally {
    axios.defaults.adapter = originalAdapter;
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = originalKey;
    if (originalModel === undefined) delete process.env.OPENAI_MODEL;
    else process.env.OPENAI_MODEL = originalModel;
  }
}

test("[ERROR] exige una sesión activa", async () => {
  const response = await POST(request("Dos bolsas de hielo", [], ""));
  equal(response.status, 401);
});

test("[ERROR] rechaza una captura vacía o demasiadas imágenes", async () => {
  await withActiveSession(async () => {
    equal((await POST(request(""))).status, 400);
    const files = Array.from({ length: 5 }, (_, i) => new File(["x"], `nota-${i}.png`, { type: "image/png" }));
    equal((await POST(request("", files))).status, 400);
    equal((await POST(request("", [new File(["x"], "nota.txt", { type: "text/plain" })]))).status, 400);
  });
});

test("[OK] recibe imágenes y devuelve el borrador sin crear una orden", async () => {
  await withActiveSession(async () => {
    const response = await POST(request("Dos bolsas de hielo", [new File(["imagen"], "nota.png", { type: "image/png" })]));
    equal(response.status, 200);
    deepEqual(await response.json(), draft);
    equal(response.headers.get("cache-control"), "no-store");
  });
});

test("[ERROR] informa cuando falta la configuración del proveedor", async () => {
  await withActiveSession(async () => {
    delete process.env.OPENAI_API_KEY;
    const response = await POST(request("Dos bolsas de hielo"));
    equal(response.status, 503);
  });
});

test("[ERROR] informa cuando el proveedor falla", async () => {
  await withActiveSession(async () => {
    globalThis.fetch = async () => new Response(null, { status: 500 });
    const response = await POST(request("Dos bolsas de hielo"));
    equal(response.status, 502);
  });
});
