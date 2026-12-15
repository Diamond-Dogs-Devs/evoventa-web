import { cookies } from "next/headers";
import { cache } from "react";
import { AuthController } from "@/shared/services/auth/AuthController";
import { readSessionCookies } from "./session-cookies";

export async function verifySession(cookieStore: Parameters<typeof readSessionCookies>[0]) {
  const { accessToken, registrationToken } = readSessionCookies(cookieStore);
  const token = registrationToken || accessToken;

  if (!token) return "anonymous" as const;

  const result = await new AuthController().verifySession(token, Boolean(registrationToken));

  if (result !== "valid") return result;

  return registrationToken ? "registration" : "active";
}

export const getSession = cache(async () => verifySession(await cookies()));

export type SessionStatus = Awaited<ReturnType<typeof verifySession>>;
