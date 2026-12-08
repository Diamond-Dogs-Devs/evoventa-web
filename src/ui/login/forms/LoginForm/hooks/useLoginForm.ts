import { useFormik } from "formik";
import { useState } from "react";
import { loginSchema } from "@/app/@anonym/schemas/login";
import type { LoginValues } from "@/shared/auth/types/auth.types";
import { useLoginService } from "../../../hooks/useLoginService";

export function useLoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const { submitLogin, isLoading } = useLoginService();
  const {
    getFieldProps,
    getFieldMeta,
    handleSubmit,
    isSubmitting,
    status,
    setStatus,
  } = useFormik<LoginValues>({
    initialValues: { email: "", password: "" },
    validationSchema: loginSchema,
    onSubmit: submitLogin,
  });

  function getField(name: keyof LoginValues) {
    const { touched, error } = getFieldMeta(name);

    return {
      input: getFieldProps(name),
      error: touched ? error : undefined,
    };
  }

  return {
    email: getField("email"),
    password: getField("password"),
    handleSubmit,
    isPending: isSubmitting || isLoading,
    error: typeof status === "string" ? status : undefined,
    clearError: () => {
      if (status) setStatus(undefined);
    },
    showPassword,
    togglePassword: () => setShowPassword((visible) => !visible),
  };
}
