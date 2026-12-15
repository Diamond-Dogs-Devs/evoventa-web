import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { newClientSchema } from "../../../../../src/ui/sales/schemas/newClientSchema";

describe("captura de cliente nuevo", () => {
  it("[OK] permite datos mínimos válidos", async () => {
    assert.equal(await newClientSchema.isValid({ name: "María", phone: "5551234567", email: "", address: "" }), true);
  });

  it("[ERROR] requiere nombre, teléfono y correo válido si se captura", async () => {
    assert.equal(await newClientSchema.isValid({ name: "", phone: "", email: "correo inválido", address: "" }), false);
    assert.equal(await newClientSchema.isValid({ name: "María", phone: "5551234567", email: "correo inválido", address: "" }), false);
  });
});
