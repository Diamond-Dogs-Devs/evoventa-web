import { strict as assert } from "node:assert";
import { test } from "node:test";
import { joinTranscript, MAX_IMAGE_SIZE, MAX_IMAGES, validateImageFile, validateImageSelection } from "@/app/@admin/asistant/utils/capture";

const image = (type: string, size: number) => ({ type, size }) as File;

test("[OK] acepta formatos de imagen admitidos dentro del límite", () => {
  for (const type of ["image/jpeg", "image/png", "image/webp"]) {
    assert.equal(validateImageFile(image(type, MAX_IMAGE_SIZE)), null);
  }
});

test("[ERROR] rechaza formatos y archivos demasiado grandes", () => {
  assert.match(validateImageFile(image("image/svg+xml", 10)) ?? "", /JPG, PNG o WebP/);
  assert.match(validateImageFile(image("image/png", MAX_IMAGE_SIZE + 1)) ?? "", /10 MB/);
});

test("[OK] une la nota anterior con el dictado final y provisional", () => {
  assert.equal(joinTranscript("  Ana pidió ", " dos aguas ", " y un hielo "), "Ana pidió dos aguas y un hielo");
  assert.equal(joinTranscript("", "tres refrescos"), "tres refrescos");
});

test("[OK] permite varias imágenes dentro de los límites", () => {
  assert.equal(validateImageSelection([image("image/png", 100)], [image("image/jpeg", 100), image("image/webp", 100)]), null);
});

test("[ERROR] limita cantidad y tamaño total de las imágenes", () => {
  assert.match(validateImageSelection(Array(MAX_IMAGES).fill(image("image/png", 1)), [image("image/png", 1)]) ?? "", /hasta 4/);
  assert.match(validateImageSelection([image("image/png", 8 * 1024 * 1024), image("image/png", 8 * 1024 * 1024)], [image("image/png", 5 * 1024 * 1024)]) ?? "", /20 MB/);
  assert.match(validateImageSelection([], [image("image/png", 0)]) ?? "", /vacía/);
});
