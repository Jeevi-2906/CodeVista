import { SUPPORTED_LANGUAGES } from "./samples";

export const MAX_CODE_LENGTH = 15000;

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export function validateReviewInput(code: unknown, language: unknown): ValidationResult {
  if (typeof code !== "string" || code.trim().length === 0) {
    return {
      isValid: false,
      error: "Source code cannot be empty or contain only whitespace.",
    };
  }

  if (code.length > MAX_CODE_LENGTH) {
    return {
      isValid: false,
      error: `Source code exceeds maximum allowed length of ${MAX_CODE_LENGTH.toLocaleString()} characters (current: ${code.length.toLocaleString()}).`,
    };
  }

  if (typeof language !== "string" || !SUPPORTED_LANGUAGES.some((lang) => lang.id === language)) {
    const validNames = SUPPORTED_LANGUAGES.map((l) => l.name).join(", ");
    return {
      isValid: false,
      error: `Unsupported programming language: "${String(language)}". Supported languages are: ${validNames}.`,
    };
  }

  return { isValid: true };
}
