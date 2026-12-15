import { URL_AUTH, URL_DOMAIN } from "@/shared/urls";
import axios from "axios";
import { AuthLoginSuccess, AuthRequest, IAuthController, NextLoginSuccess } from "./domain";

export class AuthApiController implements IAuthController {
  private readonly verificationTimeoutMs = 10_000;

  async validSesionUser(token: string): Promise<AuthRequest> {
    const { data } = await axios.post<AuthRequest>(
      `${URL_AUTH}/verifyToken`,
      {},
      {
        timeout: this.verificationTimeoutMs,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return data;
  }

  async loginUser(email: string, password: string): Promise<AuthLoginSuccess> {
    const credetials = {
      email,
      password,
    };
    const { data } = await axios.post<AuthLoginSuccess>(
      `${URL_AUTH}/login`,
      credetials,
      {
        withCredentials: true,
      }
    );
    return data;
  }

  async verifyBusinessRegistration(token: string): Promise<void> {
    await axios.post(`${URL_AUTH}/verifyBusinessRegistration`, {}, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: this.verificationTimeoutMs,
    });
  }

  async logoutUser(): Promise<void> {
    await axios.delete<AuthLoginSuccess>(`${URL_DOMAIN}/login`, {});
  }

  async loginWithNextApi(
    email: string,
    password: string
  ): Promise<NextLoginSuccess> {
    const credetials = {
      email,
      password,
    };
    const { data } = await axios.post<NextLoginSuccess>(
      `${URL_DOMAIN}/login`,
      credetials,
      {
        withCredentials: true,
      }
    );
    return data;
  }
}
