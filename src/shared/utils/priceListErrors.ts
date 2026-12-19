// Turns an API/axios error from the price-list endpoints into a message the
// user can act on. The API answers with a bare string (400 "already exists")
// or { message } (401/403), so both shapes are handled.
const responseMessage = (data: unknown): string => {
  if (typeof data === "string") return data;
  const message = (data as { message?: unknown } | null)?.message;
  if (Array.isArray(message)) return message.join(" ");
  return typeof message === "string" ? message : "";
};

export const getPriceListErrorMessage = (error: unknown): string => {
  const response = (
    error as { response?: { status?: number; data?: unknown } } | null
  )?.response;

  if (!response) {
    return "No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.";
  }

  const detail = responseMessage(response.data);

  switch (response.status) {
    case 400:
      if (/already exists/i.test(detail)) {
        return "Ya existe una lista con ese nombre, aunque esté desactivada. Usa otro nombre.";
      }
      if (/default list/i.test(detail)) {
        return "La lista predeterminada no se puede desactivar.";
      }
      return "El nombre no es válido. Revisa que no esté vacío ni pase de 50 caracteres.";
    case 401:
      return "Tu sesión expiró. Inicia sesión de nuevo.";
    case 403:
      return "Solo un administrador puede crear o modificar listas de precio.";
    case 404:
      return "La lista de precio ya no existe.";
    default:
      return "No se pudo completar la operación. Inténtalo de nuevo.";
  }
};
