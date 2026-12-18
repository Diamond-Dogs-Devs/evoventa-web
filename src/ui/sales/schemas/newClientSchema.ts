import * as Yup from "yup";

export const newClientSchema = Yup.object({
  name: Yup.string().trim().required("Escribe el nombre del cliente"),
  phone: Yup.string().trim().required("Escribe el teléfono"),
  email: Yup.string().trim().email("Escribe un correo válido"),
  address: Yup.string().trim(),
});

export interface NewClientValues {
  name: string;
  phone: string;
  email: string;
  address: string;
}
