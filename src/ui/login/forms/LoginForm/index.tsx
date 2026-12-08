"use client";

import {
  ArrowRightIcon,
  EnvelopeIcon,
  ExclamationCircleIcon,
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
} from "@heroicons/react/24/outline";
import type { FieldInputProps } from "formik";
import type { ReactNode } from "react";
import { useLoginForm } from "./hooks/useLoginForm";

type LoginFieldProps = {
  input: FieldInputProps<string>;
  error?: string;
  label: string;
  type: "email" | "password" | "text";
  autoComplete: "username" | "current-password";
  icon: ReactNode;
  action?: ReactNode;
};

function LoginField({
  input,
  error,
  label,
  type,
  autoComplete,
  icon,
  action,
}: LoginFieldProps) {
  const id = `${input.name}-login`;
  const errorId = `${id}-error`;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-title-primary"
      >
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-primary-400">
          {icon}
        </span>
        <input
          {...input}
          id={id}
          type={type}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="h-12 w-full rounded-xl border border-light-gray-600 bg-background-primary px-12 text-base text-title-primary transition focus-visible:border-button-primary focus-visible:bg-(--background) focus-visible:ring-2 focus-visible:ring-button-primary/30 focus-visible:outline-none aria-invalid:border-error-100"
        />
        {action}
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-error-100">
          {error}
        </p>
      )}
    </div>
  );
}

export function LoginForm() {
  const {
    email,
    password,
    handleSubmit,
    isPending,
    error,
    clearError,
    showPassword,
    togglePassword,
  } = useLoginForm();

  return (
    <form
      id="form-login"
      method="post"
      noValidate
      aria-busy={isPending}
      className="mt-8"
      onSubmit={handleSubmit}
      onChange={clearError}
    >
      <fieldset
        disabled={isPending}
        className="space-y-5 disabled:opacity-70"
      >
        <div id="inputs-login" className="space-y-5">
          <LoginField
            {...email}
            label="Correo electrónico"
            type="email"
            autoComplete="username"
            icon={
              <EnvelopeIcon
                aria-hidden="true"
                className="size-5"
              />
            }
          />
          <LoginField
            {...password}
            label="Contraseña"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            icon={
              <LockClosedIcon
                aria-hidden="true"
                className="size-5"
              />
            }
            action={
              <button
                type="button"
                aria-label={
                  showPassword
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
                onClick={togglePassword}
                className="absolute inset-y-1 right-1 flex w-10 cursor-pointer items-center justify-center rounded-lg text-title-secondary hover:bg-light-gray-200 focus-visible:outline-2 focus-visible:outline-button-primary"
              >
                {showPassword ? (
                  <EyeSlashIcon
                    aria-hidden="true"
                    className="size-5"
                  />
                ) : (
                  <EyeIcon
                    aria-hidden="true"
                    className="size-5"
                  />
                )}
              </button>
            }
          />
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-error-100/25 bg-error-100/5 px-3.5 py-3 text-sm text-error-100"
          >
            <ExclamationCircleIcon
              aria-hidden="true"
              className="size-5 shrink-0"
            />
            <p>{error}</p>
          </div>
        )}

        <div id="login-button">
          <button
            id="button"
            type="submit"
            className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-button-primary px-4 py-3 text-sm font-semibold text-title-light transition enabled:hover:bg-button-primaryAlt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-button-primary disabled:cursor-wait"
          >
            {isPending ? "Iniciando sesión…" : "Iniciar sesión"}
            {!isPending && (
              <ArrowRightIcon
                aria-hidden="true"
                className="size-4"
              />
            )}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
