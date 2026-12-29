"use client";

import React, { useState } from "react";

import { Button, ToastContent } from "@/shared/ui";
import { useCustomMutation } from "@/shared/api";
import { useToast } from "@/shared/overlay-manager";
import { PRICE_LISTS_KEY, PriceListI } from "@/shared/hooks/usePriceLists";
import { fieldBoxClass, fieldLabelClass } from "@/shared/ui/src/lib/atoms/field/fieldStyles";

const MAX_NAME_LENGTH = 50;

interface Props {
  existingNames: string[];
  onCreated?: (list: PriceListI) => void;
}

// Creates a price list without leaving the product panel. The list belongs to
// the whole business, so the hint says so. It is not a <form> because it sits
// inside the product Formik form (nested forms are invalid HTML).
export const NewPriceListInline = ({ existingNames, onCreated }: Props) => {
  const { open } = useToast();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { post, loading } = useCustomMutation<PriceListI>({
    url: PRICE_LISTS_KEY,
    mutateKey: PRICE_LISTS_KEY,
    onError: (err) => {
      // The API already answers with the message in Spanish.
      const message = (
        err as { response?: { data?: { message?: string | string[] } } }
      )?.response?.data?.message;
      open({
        type: "error",
        content: (
          <ToastContent
            title="Error"
            subtitle={
              (Array.isArray(message) ? message[0] : message) ??
              "No se pudo crear la lista"
            }
          />
        ),
      });
    },
  });

  const reset = () => {
    setEditing(false);
    setName("");
    setError(null);
  };

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) return setError("Escribe un nombre.");
    if (trimmed.length > MAX_NAME_LENGTH)
      return setError(`Máximo ${MAX_NAME_LENGTH} caracteres.`);
    if (existingNames.some((n) => n.toLowerCase() === trimmed.toLowerCase()))
      return setError("Ya existe una lista con ese nombre.");

    try {
      const created = await post({ name: trimmed });
      open({
        type: "success",
        content: (
          <ToastContent title="Éxito" subtitle={`Lista «${trimmed}» creada`} />
        ),
      });
      onCreated?.(created);
      reset();
    } catch {
      // the error toast is opened in onError
    }
  };

  if (!editing) {
    return (
      <Button
        type="button"
        variant="border"
        color="primary"
        size="xs"
        className="w-full justify-center"
        onClick={() => setEditing(true)}
      >
        + Nueva lista
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <label className={fieldLabelClass} htmlFor="new-price-list-name">
        Nombre de la nueva lista
      </label>
      <div className="flex gap-2">
        <div className={fieldBoxClass({ invalid: !!error })}>
          <input
            id="new-price-list-name"
            autoFocus
            value={name}
            maxLength={MAX_NAME_LENGTH}
            placeholder="Ej. Mayoreo"
            className="w-full bg-transparent outline-none"
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                submit();
              }
              if (e.key === "Escape") reset();
            }}
          />
        </div>
        <Button
          type="button"
          color="primary"
          variant="fill"
          disabled={loading}
          onClick={submit}
        >
          Crear
        </Button>
        <Button type="button" variant="border" color="primary" onClick={reset}>
          Cancelar
        </Button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <p className="text-xs text-gray-500">
        La lista estará disponible para todos tus productos y clientes.
      </p>
    </div>
  );
};
