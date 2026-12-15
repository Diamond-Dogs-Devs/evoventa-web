import type { AssistantProvider, CaptureDraft, CaptureInput } from "./domain";

export class AssistantUseCase {
  constructor(private readonly provider: AssistantProvider) {}

  capture(input: CaptureInput): Promise<CaptureDraft> {
    return this.provider.capture(input);
  }
}
