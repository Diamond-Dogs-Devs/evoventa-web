import { isAxiosError } from "axios";
import type { FormikHelpers } from "formik";
import { BusinessController } from "@/shared/services/business/BusinessController";
import { completeRegisterSchema } from "../schemas/completeRegister";

type RegistrationValues = {
  name: string;
  address: string;
  employeeCount: number | "";
};

export function useBusinessService() {
  async function completeRegistration(
    values: RegistrationValues,
    {
      setStatus,
      setSubmitting,
    }: Pick<FormikHelpers<RegistrationValues>, "setStatus" | "setSubmitting">
  ) {
    try {
      setStatus(undefined);
      const business = completeRegisterSchema.cast(values);
      const { token, user } = await new BusinessController().completeRegistration(business);
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      window.location.replace("/");
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      switch (status) {
        case 401:
          setStatus("Tu sesión ha expirado. Vuelve a iniciar sesión.");
          break;
        case 403:
          setStatus("Esta sesión no tiene un registro de negocio pendiente.");
          break;
        case 409:
          setStatus("Ya existe un negocio registrado para esta cuenta.");
          break;
        default:
          setStatus("No se pudo guardar el negocio. Inténtalo de nuevo.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return { completeRegistration };
}
