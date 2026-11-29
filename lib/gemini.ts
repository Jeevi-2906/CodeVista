import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { streamText } from "ai";
import { CODEVISTA_SYSTEM_PROMPT, buildReviewPrompt } from "./prompts";

export function getGeminiApiKey(): string | null {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY || null;
}

export async function createCodeReviewStream(code: string, language: string) {
  const apiKey = getGeminiApiKey();

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured on the server. Please add your Gemini API key to .env.local (locally) or in the Vercel Project Environment Variables."
    );
  }

  const google = createGoogleGenerativeAI({
    apiKey,
  });

  const prompt = buildReviewPrompt(code, language);
  const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  try {
    const result = streamText({
      model: google(modelName),
      system: CODEVISTA_SYSTEM_PROMPT,
      prompt,
      temperature: 0.2, // Low temperature for deterministic, precise code review
    });

    return result.toTextStreamResponse();
  } catch (error: unknown) {
    const errObj = error as { message?: string };
    // If model name error, attempt fallback to gemini-1.5-flash
    if (modelName !== "gemini-1.5-flash" && errObj?.message?.includes("model")) {
      const fallbackResult = streamText({
        model: google("gemini-1.5-flash"),
        system: CODEVISTA_SYSTEM_PROMPT,
        prompt,
        temperature: 0.2,
      });
      return fallbackResult.toTextStreamResponse();
    }
    throw error;
  }
}
