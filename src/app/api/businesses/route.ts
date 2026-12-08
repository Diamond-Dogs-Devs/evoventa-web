import { isAxiosError } from "axios";
import { NextRequest, NextResponse } from "next/server";
import { ValidationError } from "yup";
import {
  ACCESS_TOKEN_COOKIE,
  BUSINESS_REGISTRATION_COOKIE,
  readSessionCookies,
  sessionCookieOptions,
} from "@/shared/auth/session-cookies";
import { BusinessController } from "@/shared/services/business/BusinessController";
import { completeRegisterSchema } from "@/ui/business/schemas/completeRegister";

export async function POST(request: NextRequest) {
  const { accessToken, registrationToken } = readSessionCookies(request.cookies);
  if (!registrationToken) {
    return new NextResponse(null, { status: accessToken ? 403 : 401 });
  }

  try {
    const body: unknown = await request.json().catch(() => undefined);
    const business = await completeRegisterSchema.validate(body, {
      stripUnknown: true,
    });
    const registration = await new BusinessController().createBusiness(business, registrationToken);
    if (!registration?.token || !registration.user?.id) {
      return new NextResponse(null, { status: 502 });
    }

    const { token, user } = registration;
    const response = NextResponse.json({ user, token });
    response.cookies.set(ACCESS_TOKEN_COOKIE, token, sessionCookieOptions);
    response.cookies.set(BUSINESS_REGISTRATION_COOKIE, "", {
      ...sessionCookieOptions,
      maxAge: 0,
    });
    return response;
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }

    const status = isAxiosError(error) ? error.response?.status : undefined;
    switch (status) {
      case 401:
      case 403:
      case 409:
        return new NextResponse(null, { status });
      default:
        return new NextResponse(null, { status: 502 });
    }
  }
}
