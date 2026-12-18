"use client";

import { ChangeEvent } from "react";
import {
  MicrophoneIcon,
  PhotoIcon,
  SparklesIcon,
  StopIcon,
  TrashIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import { useAssistantCapture } from "../hooks/useAssistantCapture";

export function AssistantCapture() {
  const {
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
  } = useAssistantCapture();

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    selectImages(Array.from(event.target.files ?? []));
    event.target.value = "";
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-900 px-6 py-8 text-white shadow-lg sm:px-10 sm:py-10">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-violet-100">
          <SparklesIcon className="h-4 w-4" aria-hidden="true" />
          ASISTENTE DE VENTAS
          <span className="rounded bg-violet-400 px-1.5 py-0.5 text-[10px] font-bold text-violet-950">BETA</span>
        </div>
        <h2 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">Tu nota de venta, en un solo lugar</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-100 sm:text-base">
          Dicta lo que te pidieron, escribe tu nota o adjunta fotos de tus apuntes. Después, inicia la captura para revisar los conceptos detectados.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-3" aria-labelledby="dictation-title">
          <div className="flex items-start gap-3">
            <span className="rounded-xl bg-violet-100 p-2.5 text-violet-700"><MicrophoneIcon className="h-6 w-6" aria-hidden="true" /></span>
            <div>
              <h3 id="dictation-title" className="text-lg font-semibold text-slate-900">Dicta tu nota</h3>
              <p className="mt-1 text-sm text-slate-500">Habla en español. Podrás corregir el texto al terminar.</p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isCapturing}
              className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 ${isRecording ? "bg-rose-600 hover:bg-rose-700" : "bg-violet-700 hover:bg-violet-800"}`}
            >
              {isRecording ? <StopIcon className="h-5 w-5" aria-hidden="true" /> : <MicrophoneIcon className="h-5 w-5" aria-hidden="true" />}
              {isRecording ? "Detener dictado" : "Comenzar a dictar"}
            </button>
            <span className="flex items-center gap-2 text-sm text-slate-500" role="status" aria-live="polite">
              <span className={`h-2.5 w-2.5 rounded-full ${isRecording ? "animate-pulse bg-rose-500" : "bg-slate-300"}`} />
              {isRecording ? "Escuchando..." : "Micrófono apagado"}
            </span>
          </div>

          <div className="mt-7">
            <label htmlFor="assistant-note" className="mb-2 block text-sm font-semibold text-slate-800">Texto de la nota</label>
            <textarea
              id="assistant-note"
              value={note}
              onChange={(event) => updateNote(event.target.value)}
              disabled={isRecording}
              readOnly={isCapturing}
              rows={9}
              placeholder="Ejemplo: María pidió 3 refrescos de 600 ml y 2 bolsas de hielo..."
              className="w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-6 text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200 disabled:bg-slate-50"
            />
            <p className="mt-2 text-xs text-slate-500">Puedes escribir o pegar una nota. El texto dictado se puede editar cuando detengas el micrófono.</p>
          </div>

          {error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-2" aria-labelledby="image-title">
          <div className="flex items-start gap-3">
            <span className="rounded-xl bg-indigo-100 p-2.5 text-indigo-700"><PhotoIcon className="h-6 w-6" aria-hidden="true" /></span>
            <div>
              <h3 id="image-title" className="text-lg font-semibold text-slate-900">Sube tus imágenes</h3>
              <p className="mt-1 text-sm text-slate-500">Adjunta varias páginas de tus notas de revisión.</p>
            </div>
          </div>

          <label className="mt-7 flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 px-5 py-8 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50 focus-within:border-indigo-500">
            <PhotoIcon className="h-9 w-9 text-indigo-500" aria-hidden="true" />
            <span className="mt-3 text-sm font-semibold text-indigo-800">Seleccionar imágenes</span>
            <span className="mt-1 text-xs text-slate-500">Hasta 4 imágenes · JPG, PNG o WebP · 10 MB cada una, 20 MB en total</span>
            <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} disabled={isCapturing} className="sr-only" aria-label="Seleccionar imágenes de la nota" />
          </label>

          {images.length > 0 && <div className="mt-4 grid grid-cols-2 gap-3">
            {images.map(({ file, url }, index) => (
              <div key={url} className="rounded-xl border border-slate-200 p-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="min-w-0 truncate text-xs font-medium text-slate-700" title={file.name}>{file.name}</p>
                  <button type="button" onClick={() => removeImage(url)} disabled={isCapturing} aria-label={`Quitar imagen ${index + 1}`} className="rounded-lg p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50">
                    <TrashIcon className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`Vista previa de la nota ${index + 1}`} className="mt-2 h-32 w-full rounded-lg bg-slate-50 object-contain" />
              </div>
            ))}
          </div>}
          <p className="mt-4 text-xs leading-5 text-slate-500">Al iniciar la captura, las imágenes se envían al proveedor de IA configurado para extraer los conceptos.</p>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Prepara la captura</h3>
            <p className="mt-1 text-sm text-slate-500">Revisa tu texto e imágenes antes de procesarlos.</p>
          </div>
          <button type="button" onClick={startCapture} disabled={isCapturing || isRecording || (!note.trim() && images.length === 0)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-violet-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-violet-800 disabled:cursor-not-allowed disabled:bg-slate-300">
            {isCapturing ? <ArrowPathIcon className="h-5 w-5 animate-spin" aria-hidden="true" /> : <SparklesIcon className="h-5 w-5" aria-hidden="true" />}
            {isCapturing ? "Procesando..." : "Iniciar captura"}
          </button>
        </div>
        {captureError && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{captureError}</p>}
      </section>

      {draft && <section className="rounded-2xl border border-violet-200 bg-white p-5 shadow-sm sm:p-7" aria-labelledby="capture-result-title">
        <h3 id="capture-result-title" className="text-lg font-semibold text-slate-900">Borrador de la captura</h3>
        <p className="mt-1 text-sm text-slate-500">Verifica estos datos. Aún no se ha creado una venta.</p>
        {draft.clientName && <p className="mt-4 text-sm text-slate-700"><span className="font-semibold">Cliente sugerido:</span> {draft.clientName}</p>}
        {draft.items.length > 0 ? <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200">
          {draft.items.map((item, index) => <li key={`${item.description}-${index}`} className="flex justify-between gap-4 px-4 py-3 text-sm text-slate-800">
            <span>{item.description}</span><span className="shrink-0 font-semibold">{item.quantity ?? "Cantidad por confirmar"}</span>
          </li>)}
        </ul> : <p className="mt-4 text-sm text-slate-500">No se detectaron conceptos claros.</p>}
        {draft.questions.length > 0 && <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Datos por aclarar</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">{draft.questions.map((question, index) => <li key={`${question}-${index}`}>{question}</li>)}</ul>
        </div>}
      </section>}
    </div>
  );
}
