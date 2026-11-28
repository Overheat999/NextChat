import {
  REQUEST_TIMEOUT_MS,
  REQUEST_TIMEOUT_MS_FOR_THINKING,
} from "@/app/constant";

export function getTimeoutMSByModel(model: string) {
  const normalizedModel = (model || "").toLowerCase();
  if (
    normalizedModel.startsWith("dall-e") ||
    normalizedModel.startsWith("dalle") ||
    normalizedModel.startsWith("o1") ||
    normalizedModel.startsWith("o3") ||
    normalizedModel.includes("deepseek-r") ||
    normalizedModel.includes("-thinking") ||
    normalizedModel.includes("gemini-4-hydrogen")
  ) {
    return REQUEST_TIMEOUT_MS_FOR_THINKING;
  }
  return REQUEST_TIMEOUT_MS;
}
