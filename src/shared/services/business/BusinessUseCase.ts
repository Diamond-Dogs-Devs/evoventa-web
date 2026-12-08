import type { BusinessRegistrationResult, CreateBusinessDto, IBusinessController } from "./domain";

export class BusinessUseCase {
  constructor(private readonly api: IBusinessController) {}

  createBusiness(values: CreateBusinessDto, token: string): Promise<BusinessRegistrationResult> {
    return this.api.createBusiness(values, token);
  }

  completeRegistration(values: CreateBusinessDto): Promise<BusinessRegistrationResult> {
    return this.api.completeRegistration(values);
  }
}
