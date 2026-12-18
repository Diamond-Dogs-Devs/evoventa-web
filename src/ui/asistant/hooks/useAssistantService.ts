"use client";

import { useRef, useState } from "react";
import type { CaptureDraft } from "@/shared/services/assistant/domain";
import { captureDraftSchema } from "../schemas/captureDraft";

export function useAssistantService() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);

  const capture = async (note: string, images: File[]): Promise<CaptureDraft | null> => {
    if (inFlight.current) return null;
    inFlight.current = true;
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.set("note", note);
      images.forEach((image) => form.append("images", image));
      const response = await fetch("/api/asistant/capture", { method: "POST", body: form });
      const data: unknown = await response.json();
      if (!response.ok) {
        const message = typeof data === "object" && data !== null && "message" in data && typeof data.message === "string"
          ? data.message
          : "No se pudo procesar la captura.";
        throw new Error(message);
      }
      return await captureDraftSchema.validate(data, { strict: true });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo procesar la captura.");
      return null;
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  };

  return { capture, loading, error };
}
