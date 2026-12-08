import { isAxiosError } from "axios";
import type { FormikHelpers } from "formik";
import { useAuth } from "@/shared/auth/hooks/use-auth";
import type { LoginValues } from "@/shared/auth/types/auth.types";
import { INVALID_CREDENTIALS_MESSAGE } from "@/shared/services/auth/domain";

function getLoginErrorMessage(error: unknown) {
  if (isAxiosError<{ messages?: string }>(error)) {
    const { status, data } = error.response ?? {};

    if (status === 400 && data?.messages === INVALID_CREDENTIALS_MESSAGE) {
      return "Usuario y contraseña inválidos";
    }

    if (status && status >= 500) {
      return "Estamos teniendo problemas, intentelo de nuevo más tarde";
    }
  }

  return "No se pudo iniciar sesión. Inténtalo de nuevo.";
}

export function useLoginService() {
  const { login, isLoading } = useAuth();

  async function submitLogin(
    values: LoginValues,
    {
      setStatus,
      setSubmitting,
    }: Pick<FormikHelpers<LoginValues>, "setStatus" | "setSubmitting">
  ) {
    try {
      setStatus(undefined);
      await login(values);
    } catch (error) {
      setStatus(getLoginErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return { submitLogin, isLoading };
}
