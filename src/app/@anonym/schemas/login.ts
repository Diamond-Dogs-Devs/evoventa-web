import * as Yup from "yup";

export const loginSchema = Yup.object({
  email: Yup.string()
    .trim()
    .required("Ingresa tu correo electrónico")
    .email("Ingresa un correo electrónico válido"),

  password: Yup.string()
    .strict()
    .required("Ingresa tu contraseña")
    .matches(/\S/, {
      message: "Ingresa tu contraseña",
      excludeEmptyString: true,
    }),
});
