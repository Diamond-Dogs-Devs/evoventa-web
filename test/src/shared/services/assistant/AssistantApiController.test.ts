import { deepEqual, equal, match, rejects } from "node:assert/strict";
import { test } from "node:test";
import { AssistantApiController, AssistantConfigurationError, AssistantUpstreamError } from "@/shared/services/assistant/AssistantApiController";

const draft = {
  clientName: "María",
  items: [{ description: "Refresco de 600 ml", quantity: 3 }],
  questions: [],
};

async function withOpenAI(fetchImpl: typeof fetch, run: () => Promise<void>) {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.OPENAI_API_KEY;
  const originalModel = process.env.OPENAI_MODEL;
  const originalProvider = process.env.ASSISTANT_AI_PROVIDER;
  globalThis.fetch = fetchImpl;
  process.env.OPENAI_API_KEY = "clave-de-prueba";
  process.env.OPENAI_MODEL = "modelo-de-prueba";
  process.env.ASSISTANT_AI_PROVIDER = "openai";
  try {
    await run();
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = originalKey;
    if (originalModel === undefined) delete process.env.OPENAI_MODEL;
    else process.env.OPENAI_MODEL = originalModel;
    if (originalProvider === undefined) delete process.env.ASSISTANT_AI_PROVIDER;
    else process.env.ASSISTANT_AI_PROVIDER = originalProvider;
  }
}

test("[OK] envía texto e imágenes y valida el borrador del proveedor", async () => {
  await withOpenAI(async (url, options) => {
    equal(url, "https://api.openai.com/v1/responses");
    const body = JSON.parse(String(options?.body));
    equal(body.model, "modelo-de-prueba");
    equal(body.store, false);
    equal(body.text.format.type, "json_schema");
    equal(body.input[0].content[0].text, "Tres refrescos para María");
    match(body.input[0].content[1].image_url, /^data:image\/png;base64,/);
    return Response.json({ output: [{ content: [{ type: "output_text", text: JSON.stringify(draft) }] }] });
  }, async () => {
    const result = await new AssistantApiController().capture({
      note: "Tres refrescos para María",
      images: [new File(["imagen"], "nota.png", { type: "image/png" })],
    });
    deepEqual(result, draft);
  });
});

test("[ERROR] rechaza respuestas que no cumplen el contrato", async () => {
  await withOpenAI(async () => Response.json({ output: [{ content: [{ type: "output_text", text: JSON.stringify({ ...draft, items: [{ description: "Agua", quantity: -2 }] }) }] }] }), async () => {
    await rejects(new AssistantApiController().capture({ note: "Agua", images: [] }), AssistantUpstreamError);
  });
});

test("[ERROR] avisa cuando falta la configuración del proveedor", async () => {
  await withOpenAI(async () => Response.json({}), async () => {
    delete process.env.OPENAI_API_KEY;
    await rejects(new AssistantApiController().capture({ note: "Agua", images: [] }), AssistantConfigurationError);
  });
});
