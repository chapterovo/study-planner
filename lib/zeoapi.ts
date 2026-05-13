import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

export function createZeoProvider() {
  const apiKey = process.env.ZEOAPI_API_KEY;
  const baseURL = process.env.ZEOAPI_BASE_URL || "https://www.zeoapi.com/v1";

  if (!apiKey) {
    throw new Error("Missing ZEOAPI_API_KEY environment variable");
  }

  return createOpenAICompatible({
    name: "zeoapi",
    apiKey,
    baseURL,
  });
}

export function getZeoModel(modelId: string) {
  const zeo = createZeoProvider();
  return zeo(modelId);
}
