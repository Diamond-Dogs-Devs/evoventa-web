import type { User } from "@/shared/auth/types/auth.types";

export interface CreateBusinessDto {
  name: string;
  logoUrl?: string;
  address?: string;
  employeeCount?: number;
}

export interface IBusinessController {
  createBusiness(values: CreateBusinessDto, token: string): Promise<BusinessRegistrationResult>;
  completeRegistration(values: CreateBusinessDto): Promise<BusinessRegistrationResult>;
}

export interface BusinessRegistrationResult {
  token: string;
  user: User;
}
