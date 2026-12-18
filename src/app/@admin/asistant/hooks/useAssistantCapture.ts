"use client";

import { useEffect, useRef, useState } from "react";
import { joinTranscript, validateImageSelection } from "../utils/capture";
import { useAssistantService } from "@/ui/asistant/hooks/useAssistantService";
import type { CaptureDraft } from "@/shared/services/assistant/domain";

interface SelectedImage {
  file: File;
  url: string;
}

interface RecognitionResult {
  isFinal: boolean;
  0: { transcript: string };
}

interface RecognitionEvent {
  results: ArrayLike<RecognitionResult>;
}

interface RecognitionErrorEvent {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognition(): SpeechRecognitionConstructor | undefined {
  const browser = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}

export function useAssistantCapture() {
  const [note, setNote] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<SelectedImage[]>([]);
  const [draft, setDraft] = useState<CaptureDraft | null>(null);
  const { capture, loading: isCapturing, error: captureError } = useAssistantService();
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const transcriptBaseRef = useRef("");
  const imagesRef = useRef<SelectedImage[]>([]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      imagesRef.current.forEach((image) => URL.revokeObjectURL(image.url));
    };
  }, []);

  const startRecording = () => {
    if (recognitionRef.current) return;
    const Recognition = getSpeechRecognition();
    if (!Recognition) {
      setError("Este navegador no admite dictado. Puedes escribir o pegar tu nota.");
      return;
    }

    const recognition = new Recognition();
    recognition.lang = "es-MX";
    recognition.continuous = true;
    recognition.interimResults = true;
    transcriptBaseRef.current = note;
    recognitionRef.current = recognition;
    setError(null);

    recognition.onresult = (event) => {
      const final: string[] = [];
      const interim: string[] = [];
      for (const result of Array.from(event.results)) {
        (result.isFinal ? final : interim).push(result[0].transcript);
      }
      setNote(joinTranscript(transcriptBaseRef.current, final.join(" "), interim.join(" ")));
      setDraft(null);
    };
    recognition.onerror = (event) => {
      if (event.error === "aborted") return;
      const message = event.error === "not-allowed" || event.error === "service-not-allowed"
        ? "Permite el acceso al micrófono para dictar tu nota."
        : event.error === "audio-capture"
          ? "No se encontró un micrófono disponible."
          : event.error === "no-speech"
            ? "No se detectó voz. Inténtalo de nuevo."
            : "No se pudo transcribir la voz. Inténtalo de nuevo o escribe tu nota.";
      setError(message);
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      setIsRecording(false);
    };

    try {
      recognition.start();
      setIsRecording(true);
    } catch {
      recognitionRef.current = null;
      setError("No se pudo iniciar el micrófono. Inténtalo de nuevo.");
    }
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  };

  const updateNote = (value: string) => {
    setNote(value);
    setDraft(null);
    setError(null);
  };

  const selectImages = (files: File[]) => {
    if (files.length === 0) return;
    const validationError = validateImageSelection(imagesRef.current.map((image) => image.file), files);
    if (validationError) {
      setError(validationError);
      return;
    }
    imagesRef.current = [...imagesRef.current, ...files.map((file) => ({ file, url: URL.createObjectURL(file) }))];
    setImages(imagesRef.current);
    setDraft(null);
    setError(null);
  };

  const removeImage = (url: string) => {
    URL.revokeObjectURL(url);
    imagesRef.current = imagesRef.current.filter((image) => image.url !== url);
    setImages(imagesRef.current);
    setDraft(null);
  };

  const startCapture = async () => {
    if (isRecording) {
      setError("Detén el dictado antes de iniciar la captura.");
      return;
    }
    if (!note.trim() && imagesRef.current.length === 0) {
      setError("Dicta una nota o adjunta imágenes para continuar.");
      return;
    }
    setError(null);
    setDraft(null);
    const result = await capture(note, imagesRef.current.map((image) => image.file));
    if (result) setDraft(result);
  };

  return {
    note,
    updateNote,
    isRecording,
    startRecording,
    stopRecording,
    images,
    selectImages,
    removeImage,
    error,
    captureError,
    isCapturing,
    startCapture,
    draft,
  };
}
