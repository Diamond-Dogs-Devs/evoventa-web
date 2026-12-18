import { isAxiosError } from "axios";
import { AuthLoginSuccess, IAuthController, NextLoginSuccess } from "./domain";

export class AuthUseCase {
  constructor(private authApiController: IAuthController) {}
  async verifySession(token: string, requiresBusinessRegistration: boolean) {
    try {
      if (requiresBusinessRegistration) {
        await this.authApiController.verifyBusinessRegistration(token);
      } else {
        await this.authApiController.validSesionUser(token);
      }
      return "valid" as const;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) {
        return "expired" as const;
      }
      return "unavailable" as const;
    }
  }
  async loginUser(email: string, password: string): Promise<AuthLoginSuccess> {
    return this.authApiController.loginUser(email, password);
  }

  async logoutUser(): Promise<boolean> {
    try {
      await this.authApiController.logoutUser();
      return true;
    } catch (error) {
      console.log("Error on:", error);
    }
    return false;
  }

  async loginWithNextApi(
    email: string,
    password: string
  ): Promise<NextLoginSuccess> {
    return this.authApiController.loginWithNextApi(email, password);
  }
}
