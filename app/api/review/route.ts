import { NextRequest, NextResponse } from "next/server";
import { validateReviewInput } from "@/lib/validation";
import { createCodeReviewStream, getGeminiApiKey } from "@/lib/gemini";

export const maxDuration = 60; // Max execution timeout for Vercel functions

export async function POST(req: NextRequest) {
  try {
    // 1. Parse request payload
    let body: { code?: unknown; language?: unknown };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload in request body." },
        { status: 400 }
      );
    }

    const { code, language } = body || {};

    // 2. Validate input first
    const validation = validateReviewInput(code, language);
    if (!validation.isValid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // 3. Check API Key configuration
    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is missing on the server. Please add your Gemini API key to .env.local (locally) or Vercel Environment Variables.",
        },
        { status: 500 }
      );
    }

    // 4. Generate streaming response via Gemini API
    const streamResponse = await createCodeReviewStream(code as string, language as string);

    return streamResponse;
  } catch (err: unknown) {
    console.error("API /api/review error:", err);

    const errorMessage =
      (err as { message?: string })?.message ||
      "An unexpected server error occurred while contacting the Gemini API.";

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
