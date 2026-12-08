import * as Yup from "yup";
import type { CreateBusinessDto } from "@/shared/services/business/domain";

export const completeRegisterSchema: Yup.ObjectSchema<CreateBusinessDto> =
  Yup.object({
    name: Yup.string()
      .transform((_value, original: unknown) =>
        typeof original === "string" ? original.trim() : original
      )
      .typeError("Ingresa un nombre válido")
      .required("Ingresa el nombre de tu negocio"),
    address: Yup.string()
      .transform((_value, original: unknown) =>
        typeof original === "string" ? original.trim() || undefined : original
      )
      .typeError("Ingresa una dirección válida"),
    employeeCount: Yup.number()
      .transform((value, original: unknown) => original === "" ? undefined : value)
      .typeError("Ingresa un número de empleados válido")
      .integer("Ingresa un número entero")
      .min(1, "Ingresa al menos un empleado"),
    logoUrl: Yup.string().url("Ingresa una URL válida"),
  }).required();
