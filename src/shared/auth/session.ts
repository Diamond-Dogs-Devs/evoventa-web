import { cookies } from "next/headers";
import { cache } from "react";
import { AuthController } from "@/shared/services/auth/AuthController";
import { readSessionCookies } from "./session-cookies";

export const getSession = cache(async () => {
  const { accessToken, registrationToken } = readSessionCookies(await cookies());
  const auth = new AuthController();

  if (registrationToken) {
    const validRegistration = await auth.verifyBusinessRegistration(registrationToken);
    return validRegistration ? { requiresBusinessRegistration: true } : null;
  }

  const validSession = accessToken && await auth.validSesionUser(accessToken);
  return validSession ? { requiresBusinessRegistration: false } : null;
});
