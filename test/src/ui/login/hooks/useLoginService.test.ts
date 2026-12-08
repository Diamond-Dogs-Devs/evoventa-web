import { deepEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import { AxiosError } from "axios";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AuthContext } from "@/shared/auth/context/auth.context";
import type { AuthContextType } from "@/shared/auth/types/auth.types";
import { useLoginService } from "@/ui/login/hooks/useLoginService";

const credentials = { email: "prueba@example.com", password: "contraseña" };

async function submit(login: AuthContextType["login"]) {
  let submitLogin: ReturnType<typeof useLoginService>["submitLogin"] | undefined;

  function CaptureHook() {
    ({ submitLogin } = useLoginService());
    return null;
  }

  renderToStaticMarkup(
    createElement(
      AuthContext.Provider,
      { value: { user: null, isLoading: false, login, logout: () => {} } },
      createElement(CaptureHook)
    )
  );

  ok(submitLogin);
  const statuses: unknown[] = [];
  const submitting: boolean[] = [];
  await submitLogin(credentials, {
    setStatus: (status) => statuses.push(status),
    setSubmitting: (value) => submitting.push(value),
  });

  return { statuses, submitting };
}

test("[OK] envía las credenciales y termina el estado de carga", async () => {
  deepEqual(
    await submit(async (values) => deepEqual(values, credentials)),
    { statuses: [undefined], submitting: [false] }
  );
});

test("[ERROR] informa credenciales inválidas y permite reintentar", async () => {
  const error = Object.assign(new AxiosError(), {
    response: { status: 400, data: { messages: "Invalid credentials" } },
  });

  deepEqual(
    await submit(async () => {
      throw error;
    }),
    { statuses: [undefined, "Usuario y contraseña inválidos"], submitting: [false] }
  );
});

test("[ERROR] informa el fallo del servidor y permite reintentar", async () => {
  const error = Object.assign(new AxiosError(), { response: { status: 500 } });

  deepEqual(
    await submit(async () => {
      throw error;
    }),
    {
      statuses: [undefined, "Estamos teniendo problemas, intentelo de nuevo más tarde"],
      submitting: [false],
    }
  );
});

test("[ERROR] informa un fallo de conexión y permite reintentar", async () => {
  deepEqual(
    await submit(async () => {
      throw new AxiosError("Network Error");
    }),
    {
      statuses: [undefined, "No se pudo iniciar sesión. Inténtalo de nuevo."],
      submitting: [false],
    }
  );
});
