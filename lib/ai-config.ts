import { AIModelOption, AISettings } from "./types";

export const AI_MODEL_OPTIONS: AIModelOption[] = [
  {
    id: "gpt-5.4",
    label: "GPT-5.4",
    provider: "zeoapi",
    description: "High reasoning GPT model",
  },
  {
    id: "gpt-5.5",
    label: "GPT-5.5",
    provider: "zeoapi",
    description: "Latest GPT model",
  },
  {
    id: "gpt-image-2",
    label: "GPT Image 2",
    provider: "zeoapi",
    description: "Image generation via chat",
  },
  {
    id: "gemini-2.5-pro",
    label: "Gemini 2.5 Pro",
    provider: "zeoapi",
    description: "Google's advanced reasoning model",
  },
];

export const DEFAULT_AI_SETTINGS: AISettings = {
  defaultProvider: "zeoapi",
  defaultModel: "gpt-5.5",
};
