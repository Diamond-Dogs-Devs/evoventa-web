import { useFormik } from "formik";
import { useBusinessService } from "../../../hooks/useBusinessService";
import { completeRegisterSchema } from "../../../schemas/completeRegister";

const fields = [
  { name: "name", label: "Nombre del negocio", type: "text", autoComplete: "organization" },
  { name: "address", label: "Dirección", type: "text", autoComplete: "street-address" },
  { name: "employeeCount", label: "Número de empleados", type: "number", autoComplete: undefined },
] as const;

export function useCompleteRegisterForm() {
  const { completeRegistration } = useBusinessService();
  const form = useFormik({
    initialValues: { name: "", address: "", employeeCount: "" as number | "" },
    validationSchema: completeRegisterSchema,
    onSubmit: completeRegistration,
  });

  return {
    fields: fields.map((field) => ({
      ...field,
      input: form.getFieldProps(field.name),
      error: form.touched[field.name] ? form.errors[field.name] : undefined,
    })),
    isSubmitting: form.isSubmitting,
    error: typeof form.status === "string" ? form.status : undefined,
    submit: form.handleSubmit,
  };
}
