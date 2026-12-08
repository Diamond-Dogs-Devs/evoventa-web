import { isAxiosError } from "axios";
import {
  ACCESS_TOKEN_COOKIE,
  BUSINESS_REGISTRATION_COOKIE,
  BUSINESS_REGISTRATION_MAX_AGE,
  sessionCookieOptions,
} from "@/shared/auth/session-cookies";
import { AuthController } from "@/shared/services/auth/AuthController";
import { INVALID_CREDENTIALS_MESSAGE } from "@/shared/services/auth/domain";
import { NextRequest, NextResponse } from "next/server";
import { ValidationError } from "yup";
import { loginSchema } from "../../@anonym/schemas/login";

export async function DELETE() {
  const res = NextResponse.json({
    ok: true,
  });

  const expired = { ...sessionCookieOptions, maxAge: 0 };
  res.cookies.set(ACCESS_TOKEN_COOKIE, "", expired);
  res.cookies.set(BUSINESS_REGISTRATION_COOKIE, "", expired);

  return res;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => undefined);
    const { email, password } = await loginSchema.validate(body);

    const authController = new AuthController();

    const auth = await authController.loginUser(email, password);

    if (auth.requiresBusinessRegistration === true) {
      const response = NextResponse.json({ requiresBusinessRegistration: true });
      response.cookies.set(BUSINESS_REGISTRATION_COOKIE, auth.token, {
        ...sessionCookieOptions,
        maxAge: BUSINESS_REGISTRATION_MAX_AGE,
      });
      if (req.cookies.has(ACCESS_TOKEN_COOKIE)) {
        response.cookies.set(ACCESS_TOKEN_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
      }
      return response;
    }

    const response = NextResponse.json(auth);
    response.cookies.set(ACCESS_TOKEN_COOKIE, auth.token, sessionCookieOptions);
    response.cookies.set(BUSINESS_REGISTRATION_COOKIE, "", {
      ...sessionCookieOptions,
      maxAge: 0,
    });
    return response;
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: true, messages: "Parámetros inválidos" },
        { status: 400 }
      );
    }

    if (isAxiosError(error) && error.response?.status === 400) {
      const { data } = error.response;
      const message =
        typeof data === "string" ? data : data?.message ?? data?.messages;

      if (
        message === INVALID_CREDENTIALS_MESSAGE ||
        (Array.isArray(message) &&
          message.includes(INVALID_CREDENTIALS_MESSAGE))
      ) {
        return NextResponse.json(
          { error: true, messages: INVALID_CREDENTIALS_MESSAGE },
          { status: 400 }
        );
      }
    }

    console.error(
      "Login error:",
      isAxiosError(error)
        ? error.response?.status ?? error.code
        : "Unexpected error"
    );

    return NextResponse.json(
      {
        error: true,
        messages: "Hubo un error al invocar el servicio",
      },
      { status: 500 }
    );
  }
}
