import { AuthLoginSuccess, IAuthController, NextLoginSuccess } from "./domain";

export class AuthUseCase {
  constructor(private authApiController: IAuthController) {}
  async validSesionUser(token: string): Promise<boolean> {
    try {
      await this.authApiController.validSesionUser(token);
      return true;
    } catch {
      console.error("Error en la validación");
    }
    return false;
  }
  async loginUser(email: string, password: string): Promise<AuthLoginSuccess> {
    return this.authApiController.loginUser(email, password);
  }

  async verifyBusinessRegistration(token: string): Promise<boolean> {
    try {
      await this.authApiController.verifyBusinessRegistration(token);
      return true;
    } catch {
      return false;
    }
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
