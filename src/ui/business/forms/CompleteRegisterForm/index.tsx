"use client";

import { useCompleteRegisterForm } from "./hooks/useCompleteRegisterForm";

export function CompleteRegisterForm() {
  const { fields, error, isSubmitting, submit } = useCompleteRegisterForm();

  return (
    <form onSubmit={submit} method="post" noValidate aria-busy={isSubmitting} className="mt-8">
      <fieldset disabled={isSubmitting} className="space-y-5 disabled:opacity-70">
        {fields.map(({ name, label, type, autoComplete, input, error: fieldError }) => (
          <div key={name}>
            <label htmlFor={name} className="mb-2 block text-sm font-semibold text-title-primary">
              {label}
              {name !== "name" && <span className="ml-2 font-normal text-title-secondary">(opcional)</span>}
            </label>
            <input
              {...input}
              id={name}
              type={type}
              autoComplete={autoComplete}
              aria-required={name === "name"}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={fieldError ? `${name}-error` : undefined}
              className="h-12 w-full rounded-xl border border-light-gray-600 bg-background-primary px-4 text-base text-title-primary focus-visible:border-button-primary focus-visible:ring-2 focus-visible:ring-button-primary/30 focus-visible:outline-none aria-invalid:border-error-100"
            />
            {fieldError && <p id={`${name}-error`} className="mt-1.5 text-sm text-error-100">{fieldError}</p>}
          </div>
        ))}

        {error && (
          <p role="alert" className="rounded-xl border border-error-100/25 bg-error-100/5 px-4 py-3 text-sm text-error-100">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-button-primary px-4 py-3 text-sm font-semibold text-title-light enabled:hover:bg-button-primaryAlt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-button-primary disabled:cursor-wait"
        >
          {isSubmitting ? "Guardando…" : "Guardar y continuar"}
        </button>
      </fieldset>
    </form>
  );
}
