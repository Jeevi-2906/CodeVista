"use client";

import { useState, useRef, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CodeEditor } from "@/components/CodeEditor";
import { LanguageSelector } from "@/components/LanguageSelector";
import { ReviewPanel } from "@/components/ReviewPanel";
import { LoadingState } from "@/components/LoadingState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { HistoryPanel } from "@/components/HistoryPanel";
import { SUPPORTED_LANGUAGES, SupportedLanguage, SAMPLE_CODES } from "@/lib/samples";
import { MAX_CODE_LENGTH, validateReviewInput } from "@/lib/validation";
import { saveHistoryItem, ReviewHistoryItem, getHistory } from "@/lib/history";
import {
  Sparkles,
  Trash2,
  FileCode,
  History,
  CheckCircle2,
  ArrowLeft,
  ChevronDown,
} from "lucide-react";

const emptySubscribe = () => () => {};

export default function ReviewerPage() {
  const [language, setLanguage] = useState<SupportedLanguage>("python");
  const [code, setCode] = useState<string>(SAMPLE_CODES.python.code);
  const [reviewText, setReviewText] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [historyCount, setHistoryCount] = useState<number>(0);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [samplesDropdownOpen, setSamplesDropdownOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync client-only history count safely after mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setHistoryCount(getHistory().length);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Abort controller for cancellation if needed
  const abortControllerRef = useRef<AbortController | null>(null);

  // Show auto-dismiss toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Switch language handler
  const handleLanguageChange = (newLang: SupportedLanguage) => {
    setLanguage(newLang);
    if (!code.trim() || Object.values(SAMPLE_CODES).some((s) => s.code.trim() === code.trim())) {
      setCode(SAMPLE_CODES[newLang].code);
      showToast(`Loaded ${SUPPORTED_LANGUAGES.find((l) => l.id === newLang)?.name} sample`);
    }
  };

  // Clear code with confirmation
  const handleClearCode = () => {
    if (!code.trim()) return;
    if (window.confirm("Are you sure you want to clear the editor?")) {
      setCode("");
      showToast("Editor cleared");
    }
  };

  // Load specific sample
  const handleLoadSample = (langId: SupportedLanguage) => {
    setLanguage(langId);
    setCode(SAMPLE_CODES[langId].code);
    setSamplesDropdownOpen(false);
    showToast(`Loaded sample for ${SUPPORTED_LANGUAGES.find((l) => l.id === langId)?.name}`);
  };

  // Restore from history
  const handleSelectHistoryItem = (item: ReviewHistoryItem) => {
    setLanguage(item.language as SupportedLanguage);
    setCode(item.code);
    setReviewText(item.review);
    setErrorMessage(null);
    showToast("Restored review from history");
  };

  // Trigger review via backend streaming
  const handleReviewCode = async () => {
    // 1. Validation
    const validation = validateReviewInput(code, language);
    if (!validation.isValid) {
      setErrorMessage(validation.error || "Invalid input.");
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);
    setIsStreaming(true);
    setReviewText("");

    // Create abort controller
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let errDesc = `Server returned status ${response.status} (${response.statusText})`;
        try {
          const errJson = await response.json();
          if (errJson && errJson.error) {
            errDesc = errJson.error;
          }
        } catch {
          // ignore json parse error
        }
        throw new Error(errDesc);
      }

      if (!response.body) {
        throw new Error("Readable stream is not supported in this browser or environment.");
      }

      // Stream reader
      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let accumulated = "";

      setIsLoading(false); // Response has begun streaming

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        accumulated += chunk;
        setReviewText((prev) => prev + chunk);
      }

      setIsStreaming(false);

      // Save to local history when completed
      if (accumulated.trim().length > 0) {
        saveHistoryItem({
          language,
          code,
          review: accumulated,
        });
        setHistoryCount(getHistory().length);
        showToast("Review completed and saved to history!");
      }
    } catch (err: unknown) {
      const errorObj = err as { name?: string; message?: string };
      if (errorObj?.name === "AbortError") {
        console.log("Review request aborted by user");
        return;
      }
      console.error("Review request error:", err);
      setErrorMessage(errorObj?.message || "An unexpected error occurred while reviewing the code.");
      setIsStreaming(false);
      setIsLoading(false);
    }
  };

  const charCount = code.length;
  const isNearLimit = charCount > MAX_CODE_LENGTH * 0.85;
  const isOverLimit = charCount > MAX_CODE_LENGTH;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#070b16] text-slate-900 dark:text-slate-100">
      <Navbar />

      {/* Workspace Header Subbar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1e] px-4 sm:px-6 lg:px-8 py-3 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-medium text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </Link>
            <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-800" />
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              AI Code Reviewer Workspace
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {/* History drawer button */}
            <button
              type="button"
              onClick={() => {
                setHistoryCount(getHistory().length);
                setHistoryOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-indigo-400 dark:hover:border-indigo-700 text-slate-700 dark:text-slate-300 transition-colors shadow-2xs"
            >
              <History className="w-3.5 h-3.5 text-indigo-500" />
              <span>History</span>
              {mounted && historyCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-200 dark:border-indigo-800">
                  {historyCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Error message banner if any */}
        {errorMessage && (
          <div className="mb-6">
            <ErrorMessage
              error={errorMessage}
              onRetry={handleReviewCode}
              onDismiss={() => setErrorMessage(null)}
            />
          </div>
        )}

        {/* 2-Column Split Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* ================= LEFT PANEL: Code Input ================= */}
          <div className="flex flex-col h-[520px] lg:h-[640px] bg-white dark:bg-slate-900/70 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-4 sm:p-5 space-y-4">
            {/* Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center gap-2">
                <LanguageSelector
                  value={language}
                  onChange={handleLanguageChange}
                  disabled={isStreaming || isLoading}
                />
              </div>

              {/* Sample Code Dropdown & Clear */}
              <div className="flex items-center gap-2">
                {/* Samples selector */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setSamplesDropdownOpen(!samplesDropdownOpen)}
                    disabled={isStreaming || isLoading}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-indigo-400 dark:hover:border-indigo-700 transition-colors disabled:opacity-50"
                  >
                    <FileCode className="w-3.5 h-3.5 text-indigo-500" />
                    <span className="hidden sm:inline">Samples</span>
                    <ChevronDown className="w-3 h-3 text-slate-400" />
                  </button>

                  {samplesDropdownOpen && (
                    <div className="absolute right-0 mt-1 w-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl py-1 z-30 animate-in fade-in zoom-in-95 duration-100">
                      <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                        Load Sample Snippet
                      </div>
                      <div className="max-h-60 overflow-y-auto py-1">
                        {SUPPORTED_LANGUAGES.map((lang) => {
                          const sample = SAMPLE_CODES[lang.id];
                          return (
                            <button
                              key={lang.id}
                              type="button"
                              onClick={() => handleLoadSample(lang.id)}
                              className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors block"
                            >
                              <div className="font-semibold text-slate-800 dark:text-slate-200">
                                {sample.name}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">
                                {sample.description}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Clear button */}
                <button
                  type="button"
                  onClick={handleClearCode}
                  disabled={isStreaming || isLoading || !code}
                  title="Clear source code"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-800/60 transition-colors disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              </div>
            </div>

            {/* Monaco Code Editor */}
            <div className="flex-1 min-h-0 flex flex-col">
              <CodeEditor
                code={code}
                onChange={setCode}
                language={language}
                disabled={isStreaming || isLoading}
              />
            </div>

            {/* Bottom Editor Bar: Counter & Submit */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2 text-xs">
                <span
                  className={`font-mono ${
                    isOverLimit
                      ? "text-rose-600 font-bold"
                      : isNearLimit
                      ? "text-amber-500 font-semibold"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {charCount.toLocaleString()} / {MAX_CODE_LENGTH.toLocaleString()} chars
                </span>
                {isOverLimit && (
                  <span className="text-[11px] text-rose-500 font-medium">Exceeds limit</span>
                )}
              </div>

              <button
                type="button"
                onClick={handleReviewCode}
                disabled={isStreaming || isLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-600/30 hover:shadow-indigo-600/40 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isLoading ? "Initiating..." : isStreaming ? "Analyzing..." : "Review Code"}</span>
              </button>
            </div>
          </div>

          {/* ================= RIGHT PANEL: AI Review Results ================= */}
          <div className="flex flex-col h-[520px] lg:h-[640px] min-h-0">
            {isLoading && !reviewText ? (
              <div className="h-full flex items-center justify-center bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <LoadingState message="Analyzing source code with Gemini..." />
              </div>
            ) : (
              <ReviewPanel
                reviewText={reviewText}
                isStreaming={isStreaming}
                language={language}
                onRegenerate={handleReviewCode}
                onReset={() => {
                  if (abortControllerRef.current) {
                    abortControllerRef.current.abort();
                  }
                  setReviewText("");
                  setErrorMessage(null);
                  setIsLoading(false);
                  setIsStreaming(false);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            )}
          </div>
        </div>
      </main>

      {/* History Drawer Modal */}
      <HistoryPanel
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onSelectReview={handleSelectHistoryItem}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xl border border-slate-800 dark:border-slate-200 text-xs font-semibold animate-in fade-in slide-in-from-bottom-2 duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      <Footer />
    </div>
  );
}
