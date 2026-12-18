export const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
export const MAX_IMAGES = 4;
export const MAX_TOTAL_IMAGE_SIZE = 20 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return "Selecciona una imagen JPG, PNG o WebP.";
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return "La imagen debe pesar menos de 10 MB.";
  }
  return null;
}

export function joinTranscript(base: string, final: string, interim = ""): string {
  return [base.trim(), final.trim(), interim.trim()].filter(Boolean).join(" ");
}

export function validateImageSelection(existing: File[], incoming: File[]): string | null {
  if (existing.length + incoming.length > MAX_IMAGES) {
    return `Puedes adjuntar hasta ${MAX_IMAGES} imágenes.`;
  }
  for (const file of incoming) {
    const error = validateImageFile(file);
    if (error) return error;
    if (file.size === 0) return "La imagen está vacía.";
  }
  const total = [...existing, ...incoming].reduce((sum, file) => sum + file.size, 0);
  if (total > MAX_TOTAL_IMAGE_SIZE) return "Las imágenes no deben superar 20 MB en total.";
  return null;
}
