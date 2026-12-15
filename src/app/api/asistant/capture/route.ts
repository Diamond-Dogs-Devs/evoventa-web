import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/shared/auth/session";
import { AssistantController } from "@/shared/services/assistant/AssistantController";
import { AssistantConfigurationError } from "@/shared/services/assistant/AssistantApiController";
import { MAX_IMAGES, MAX_TOTAL_IMAGE_SIZE, validateImageSelection } from "@/app/@admin/asistant/utils/capture";

export const runtime = "nodejs";

const headers = { "Cache-Control": "no-store" };
const MAX_NOTE_LENGTH = 5000;

export async function POST(request: NextRequest) {
  const session = await verifySession(request.cookies);
  if (session !== "active") {
    return NextResponse.json(
      { message: session === "unavailable" ? "No se pudo validar la sesión." : "Inicia sesión para continuar." },
      { status: session === "unavailable" ? 503 : 401, headers }
    );
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (contentLength > MAX_TOTAL_IMAGE_SIZE + 1024 * 1024) {
    return NextResponse.json({ message: "Los archivos exceden el límite de 20 MB." }, { status: 413, headers });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ message: "No se pudo leer la captura." }, { status: 400, headers });
  }
  const noteValue = form.get("note");
  if (noteValue !== null && typeof noteValue !== "string") {
    return NextResponse.json({ message: "La nota debe ser texto." }, { status: 400, headers });
  }
  const note = typeof noteValue === "string" ? noteValue.trim() : "";
  const files = form.getAll("images");
  if (note.length > MAX_NOTE_LENGTH || files.length > MAX_IMAGES || files.some((file) => !(file instanceof File))) {
    return NextResponse.json({ message: "La nota o las imágenes exceden los límites permitidos." }, { status: 400, headers });
  }
  const images = files as File[];
  const imageError = validateImageSelection([], images);
  if (imageError) {
    return NextResponse.json({ message: imageError }, { status: 400, headers });
  }
  if (!note && images.length === 0) {
    return NextResponse.json({ message: "Dicta una nota o adjunta imágenes para continuar." }, { status: 400, headers });
  }

  try {
    const draft = await new AssistantController().capture({ note, images });
    return NextResponse.json(draft, { headers });
  } catch (error) {
    const configured = error instanceof AssistantConfigurationError;
    return NextResponse.json(
      { message: configured ? "El asistente aún no está configurado. Contacta al administrador." : "No se pudo procesar la captura. Inténtalo de nuevo." },
      { status: configured ? 503 : 502, headers }
    );
  }
}
