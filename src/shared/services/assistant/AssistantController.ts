import { AssistantApiController } from "./AssistantApiController";
import { AssistantUseCase } from "./AssistantUseCase";
import type { CaptureDraft, CaptureInput } from "./domain";

export class AssistantController {
  private readonly useCase = new AssistantUseCase(new AssistantApiController());

  capture(input: CaptureInput): Promise<CaptureDraft> {
    return this.useCase.capture(input);
  }
}
