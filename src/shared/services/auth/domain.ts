export const INVALID_CREDENTIALS_MESSAGE = "Invalid credentials";

type AuthRequestError = {
  message: string;
  error: string;
  statusCode: number;
};

type AuthRequestSuccess = {
  id: string;
  employeeNumber: string;
  email: string;
  name: string;
  telephone: string;
  role: string;
  imageUrl: string | null;
  imagePublicId: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  iat: number;
  exp: number;
};

type ActiveLogin = {
  user: AuthRequestSuccess;
  token: string;
  requiresBusinessRegistration?: false;
};

export type AuthLoginSuccess =
  | ActiveLogin
  | { requiresBusinessRegistration: true; token: string };

export type NextLoginSuccess =
  | ActiveLogin
  | { requiresBusinessRegistration: true };

export type AuthRequest = AuthRequestSuccess | AuthRequestError;

export interface IAuthController {
  validSesionUser(token: string): Promise<AuthRequest>;
  verifyBusinessRegistration(token: string): Promise<void>;
  loginUser(email: string, password: string): Promise<AuthLoginSuccess>;
  logoutUser(): Promise<void>;
  loginWithNextApi(email: string, password: string): Promise<NextLoginSuccess>;
}
