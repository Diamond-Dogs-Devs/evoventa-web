import axios from "axios";
import { URL_BUSINESS } from "@/shared/urls";
import type { BusinessRegistrationResult, CreateBusinessDto, IBusinessController } from "./domain";

export class BusinessApiController implements IBusinessController {
  async createBusiness(values: CreateBusinessDto, token: string): Promise<BusinessRegistrationResult> {
    const { data } = await axios.post<BusinessRegistrationResult>(URL_BUSINESS, values, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data;
  }

  async completeRegistration(values: CreateBusinessDto): Promise<BusinessRegistrationResult> {
    const { data } = await axios.post<BusinessRegistrationResult>("/api/businesses", values);
    return data;
  }
}
