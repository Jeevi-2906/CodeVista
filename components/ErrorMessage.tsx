"use client";

import { AlertCircle, RefreshCw, KeyRound, X } from "lucide-react";

interface ErrorMessageProps {
  error: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export function ErrorMessage({ error, onRetry, onDismiss }: ErrorMessageProps) {
  const isKeyIssue =
    error.toLowerCase().includes("gemini_api_key") ||
    error.toLowerCase().includes("api key") ||
    error.toLowerCase().includes("api_key") ||
    error.toLowerCase().includes("quota") ||
    error.toLowerCase().includes("unauthorized");

  return (
    <div className="rounded-xl border border-rose-300 dark:border-rose-900/60 bg-rose-50/90 dark:bg-rose-950/40 p-4 sm:p-5 text-rose-900 dark:text-rose-200 shadow-sm animate-in fade-in duration-200">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-900/80 flex items-center justify-center shrink-0 text-rose-600 dark:text-rose-300">
          <AlertCircle className="w-5 h-5" />
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-rose-800 dark:text-rose-200">
              Review Generation Failed
            </h4>
            {onDismiss && (
              <button
                type="button"
                onClick={onDismiss}
                className="text-rose-400 hover:text-rose-600 dark:hover:text-rose-300 transition-colors"
                aria-label="Dismiss error"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <p className="text-xs sm:text-sm text-rose-700 dark:text-rose-300/90 leading-relaxed">
            {error}
          </p>

          {isKeyIssue && (
            <div className="mt-3 p-3 rounded-lg bg-white/70 dark:bg-slate-900/80 border border-rose-200 dark:border-rose-900/50 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
              <div className="font-semibold flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                <KeyRound className="w-3.5 h-3.5" />
                How to configure your Gemini API Key:
              </div>
              <p>
                1. Create a <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono text-indigo-600 dark:text-indigo-300">.env.local</code> file in your project root.
              </p>
              <p>
                2. Add <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono text-indigo-600 dark:text-indigo-300">GEMINI_API_KEY=your_gemini_api_key</code>.
              </p>
              <p>
                3. On Vercel, set <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono">GEMINI_API_KEY</code> under Project Settings &rarr; Environment Variables.
              </p>
            </div>
          )}

          {onRetry && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg text-white bg-rose-600 hover:bg-rose-500 shadow-xs active:scale-[0.98] transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Analysis
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
