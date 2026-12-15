export interface CaptureItem {
  description: string;
  quantity: number | null;
}

export interface CaptureDraft {
  clientName: string | null;
  items: CaptureItem[];
  questions: string[];
}

export interface CaptureInput {
  note: string;
  images: File[];
}

export interface AssistantProvider {
  capture(input: CaptureInput): Promise<CaptureDraft>;
}
