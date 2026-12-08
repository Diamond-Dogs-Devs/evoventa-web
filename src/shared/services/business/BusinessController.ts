import { BusinessApiController } from "./BusinessApiController";
import { BusinessUseCase } from "./BusinessUseCase";
import type { BusinessRegistrationResult, CreateBusinessDto, IBusinessController } from "./domain";

export class BusinessController implements IBusinessController {
  private readonly useCase = new BusinessUseCase(new BusinessApiController());

  createBusiness(values: CreateBusinessDto, token: string): Promise<BusinessRegistrationResult> {
    return this.useCase.createBusiness(values, token);
  }

  completeRegistration(values: CreateBusinessDto): Promise<BusinessRegistrationResult> {
    return this.useCase.completeRegistration(values);
  }
}
