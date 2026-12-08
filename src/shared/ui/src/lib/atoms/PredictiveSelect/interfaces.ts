import { PredictiveSelectValue } from "./types";

export interface PredictiveSelectOption {
  label: string;
  value: PredictiveSelectValue;
}

export interface PredictiveSelectProps {
  options: PredictiveSelectOption[];
  value?: PredictiveSelectValue;
  onChange: (value: PredictiveSelectValue) => void;
  placeholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
}
