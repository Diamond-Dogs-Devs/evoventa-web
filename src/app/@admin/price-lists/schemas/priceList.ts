import * as Yup from "yup";

export const priceListSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .required("El nombre es requerido")
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(50, "El nombre no debe exceder los 50 caracteres")
    .matches(/^[^$%&|<>#]*$/, "No se permiten caracteres especiales"),
});
