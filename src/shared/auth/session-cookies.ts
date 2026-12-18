import type { NextResponse } from "next/server";

export const ACCESS_TOKEN_COOKIE = "access_token";
export const BUSINESS_REGISTRATION_COOKIE = "requires_business_registration";
export const BUSINESS_REGISTRATION_MAX_AGE = 15 * 60;

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24,
} as const;

export function expireSessionCookies(response: NextResponse) {
  const expired = { ...sessionCookieOptions, maxAge: 0 };
  response.cookies.set(ACCESS_TOKEN_COOKIE, "", expired);
  response.cookies.set(BUSINESS_REGISTRATION_COOKIE, "", expired);
}

export function readSessionCookies(cookies: {
  get(name: string): { value: string } | undefined;
}) {
  const accessToken = cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const registrationCookie = cookies.get(BUSINESS_REGISTRATION_COOKIE)?.value;

  return {
    accessToken,
    registrationToken: registrationCookie,
  };
}
